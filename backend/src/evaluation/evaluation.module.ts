import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EvaluatorService } from './evaluator.service';
import { DeltaService } from './delta.service';
import { EvaluationProcessor, EVALUATION_QUEUE } from './evaluation.processor';
import { SegmentsModule } from '../segments/segments.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: EVALUATION_QUEUE }),
    SegmentsModule,
    EventsModule,
  ],
  providers: [EvaluatorService, DeltaService, EvaluationProcessor],
  exports: [EvaluatorService, DeltaService, EVALUATION_QUEUE,
    BullModule.registerQueue({ name: EVALUATION_QUEUE })],
})
export class EvaluationModule {}
