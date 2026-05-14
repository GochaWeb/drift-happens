import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Segment } from './segment.entity';
import { SegmentSnapshot } from './segment-snapshot.entity';
import { DeltaLog } from './delta-log.entity';
import { Client } from './client.entity';

@Injectable()
export class SegmentsService {
  constructor(
    @InjectRepository(Segment)
    private readonly segmentRepo: Repository<Segment>,
    @InjectRepository(SegmentSnapshot)
    private readonly snapshotRepo: Repository<SegmentSnapshot>,
    @InjectRepository(DeltaLog)
    private readonly deltaRepo: Repository<DeltaLog>,
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(): Promise<Segment[]> {
    return this.segmentRepo.find({ order: { createdAt: 'ASC' } });
  }

  async findOne(id: string): Promise<Segment> {
    const seg = await this.segmentRepo.findOne({ where: { id } });
    if (!seg) throw new NotFoundException(`Segment ${id} not found`);
    return seg;
  }

  // სეგმენტში შემავალი კლიენტების სია (snapshot-იდან + client join)
  async getMembers(segmentId: string): Promise<Client[]> {
    return this.dataSource
      .getRepository(Client)
      .createQueryBuilder('c')
      .innerJoin(
        'segment_snapshots',
        'ss',
        'ss.client_id = c.id AND ss.segment_id = :segId',
        { segId: segmentId },
      )
      .orderBy('c.name', 'ASC')
      .getMany();
  }

  // delta ლოგი სეგმენტისთვის
  async getDeltaLog(
    segmentId: string,
    limit = 50,
  ): Promise<DeltaLog[]> {
    return this.deltaRepo.find({
      where: { segmentId },
      order: { occurredAt: 'DESC' },
      take: limit,
    });
  }

  // წევრების რაოდენობა
  async getMemberCount(segmentId: string): Promise<number> {
    return this.snapshotRepo.count({ where: { segmentId } });
  }

  // სეგმენტების სია + წევრების რაოდენობა
  async findAllWithCounts(): Promise<Array<Segment & { memberCount: number }>> {
    const segments = await this.findAll();
    const counts = await Promise.all(
      segments.map((s) => this.getMemberCount(s.id)),
    );
    return segments.map((s, i) => ({ ...s, memberCount: counts[i] }));
  }

  // სტატიკური სეგმენტის ხელით განახლება
  async unfreeze(id: string): Promise<void> {
    const seg = await this.findOne(id);
    if (seg.type !== 'static') return;
    await this.segmentRepo.update(id, { isFrozen: false });
  }

  async refreeze(id: string): Promise<void> {
    await this.segmentRepo.update(id, { isFrozen: true });
  }
}
