import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Segment } from './segment.entity';

// rule_type-ების ლექსიკონი:
// transaction_days   — ბოლო N დღეში ≥1 ტრანზაქცია
// min_spent_days     — ბოლო N დღეში ჯამი ≥ X (value: {amount, days})
// no_activity_days   — ბოლო N+ დღეში ტრანზაქცია არ ყოფილა
// in_segment         — კლიენტი სხვა სეგმენტში უნდა იყოს (value: segment_id)

export type RuleType =
  | 'transaction_days'
  | 'min_spent_days'
  | 'no_activity_days'
  | 'in_segment';

@Entity('segment_rules')
export class SegmentRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'segment_id' })
  segmentId: string;

  @ManyToOne(() => Segment, (s) => s.rules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'segment_id' })
  segment: Segment;

  @Column({ name: 'rule_type' })
  ruleType: RuleType;

  @Column({ nullable: true })
  operator: string;

  @Column({ type: 'jsonb' })
  value: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
