import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn
} from 'typeorm';

export type ChangeType = 'added' | 'removed';

@Entity('delta_log')
export class DeltaLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'segment_id' })
  segmentId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ name: 'change_type' })
  changeType: ChangeType;

  @CreateDateColumn({ name: 'occurred_at' })
  occurredAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;
}
