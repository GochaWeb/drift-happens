import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, Unique
} from 'typeorm';

@Entity('segment_snapshots')
@Unique(['segmentId', 'clientId'])
export class SegmentSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'segment_id' })
  segmentId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @CreateDateColumn({ name: 'added_at' })
  addedAt: Date;
}
