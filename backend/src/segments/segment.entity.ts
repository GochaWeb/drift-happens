import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany
} from 'typeorm';
import { SegmentRule } from './segment-rule.entity';

export type SegmentType = 'dynamic' | 'static';

@Entity('segments')
export class Segment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: 'dynamic' })
  type: SegmentType;

  @Column({ name: 'is_frozen', default: false })
  isFrozen: boolean;

  @OneToMany(() => SegmentRule, (r) => r.segment, { eager: true })
  rules: SegmentRule[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
