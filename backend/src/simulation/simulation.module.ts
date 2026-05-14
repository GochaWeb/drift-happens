import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SimulationController } from './simulation.controller';
import { SegmentsModule } from '../segments/segments.module';
import { EVALUATION_QUEUE } from '../evaluation/evaluation.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: EVALUATION_QUEUE }),
    SegmentsModule,
  ],
  controllers: [SimulationController],
})
export class SimulationModule {}
