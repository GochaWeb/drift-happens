import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Segment } from './segment.entity';
import { SegmentRule } from './segment-rule.entity';
import { SegmentSnapshot } from './segment-snapshot.entity';
import { DeltaLog } from './delta-log.entity';
import { Client } from './client.entity';
import { Transaction } from './transaction.entity';
import { SegmentsService } from './segments.service';
import { SegmentsController } from './segments.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Segment, SegmentRule, SegmentSnapshot,
      DeltaLog, Client, Transaction,
    ]),
  ],
  controllers: [SegmentsController],
  providers: [SegmentsService],
  exports: [SegmentsService, TypeOrmModule],
})
export class SegmentsModule {}
