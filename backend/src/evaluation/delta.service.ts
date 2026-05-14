import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SegmentSnapshot } from '../segments/segment-snapshot.entity';
import { DeltaLog } from '../segments/delta-log.entity';

export interface SegmentDelta {
  segmentId: string;
  added: string[];    // client_id-ები
  removed: string[];  // client_id-ები
  totalAfter: number;
}

/**
 * DeltaService
 *
 * ახდენს:
 * 1. ძველი snapshot-ის ჩატვირთვას
 * 2. ახალი სიმრავლესთან შედარებას (set difference)
 * 3. Snapshot ცხრილის განახლებას (DELETE + INSERT)
 * 4. delta_log-ში ჩაწერას
 *
 * ყველაფერი ერთ transaction-ში — atomicity გარანტირებულია.
 */
@Injectable()
export class DeltaService {
  private readonly logger = new Logger(DeltaService.name);

  constructor(
    @InjectRepository(SegmentSnapshot)
    private readonly snapshotRepo: Repository<SegmentSnapshot>,
    @InjectRepository(DeltaLog)
    private readonly deltaRepo: Repository<DeltaLog>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * შეადარებს ახალ სიმრავლეს ძველ snapshot-ს,
   * განაახლებს DB-ს და დააბრუნებს delta-ს.
   */
  async applyDelta(
    segmentId: string,
    newMemberIds: Set<string>,
    metadata?: Record<string, any>,
  ): Promise<SegmentDelta> {
    return this.dataSource.transaction(async (manager) => {
      // ძველი snapshot
      const existing = await manager.find(SegmentSnapshot, {
        where: { segmentId },
        select: ['clientId'],
      });
      const oldSet = new Set(existing.map((s) => s.clientId));

      // delta გამოთვლა — set difference
      const added = [...newMemberIds].filter((id) => !oldSet.has(id));
      const removed = [...oldSet].filter((id) => !newMemberIds.has(id));

      if (added.length === 0 && removed.length === 0) {
        this.logger.debug(`Segment ${segmentId}: no change`);
        return { segmentId, added: [], removed: [], totalAfter: oldSet.size };
      }

      this.logger.log(
        `Segment ${segmentId}: +${added.length} / -${removed.length}`,
      );

      // snapshot განახლება: removed წაიშლება, added დაემატება
      if (removed.length > 0) {
        await manager
          .createQueryBuilder()
          .delete()
          .from(SegmentSnapshot)
          .where('segment_id = :segmentId AND client_id IN (:...ids)', {
            segmentId,
            ids: removed,
          })
          .execute();
      }

      if (added.length > 0) {
        await manager
          .createQueryBuilder()
          .insert()
          .into(SegmentSnapshot)
          .values(
            added.map((clientId) => ({ segmentId, clientId })),
          )
          .orIgnore() // UNIQUE constraint-ის შემთხვევაში
          .execute();
      }

      // delta_log-ში ჩაწერა
      const logEntries = [
        ...added.map((clientId) => ({
          segmentId,
          clientId,
          changeType: 'added' as const,
          metadata,
        })),
        ...removed.map((clientId) => ({
          segmentId,
          clientId,
          changeType: 'removed' as const,
          metadata,
        })),
      ];

      await manager.save(DeltaLog, logEntries);

      return {
        segmentId,
        added,
        removed,
        totalAfter: newMemberIds.size,
      };
    });
  }

  /**
   * სტატიკური სეგმენტის ხელით გადათვლა:
   * unfreezes → evaluates → re-freezes
   * (ამ მეთოდს evaluation module-ი გამოიყენებს)
   */
  async getCurrentSnapshot(segmentId: string): Promise<Set<string>> {
    const rows = await this.snapshotRepo.find({
      where: { segmentId },
      select: ['clientId'],
    });
    return new Set(rows.map((r) => r.clientId));
  }
}
