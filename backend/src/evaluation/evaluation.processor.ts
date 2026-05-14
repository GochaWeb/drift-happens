import { Processor, WorkerHost, InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EvaluatorService } from './evaluator.service';
import { DeltaService, SegmentDelta } from './delta.service';
import { Segment } from '../segments/segment.entity';
import { SegmentRule } from '../segments/segment-rule.entity';
import { EventsGateway } from '../events/events.gateway';

export const EVALUATION_QUEUE = 'segment-evaluation';

export interface EvalJobData {
  segmentId: string;
  triggeredBy?: string; // 'simulation' | 'cascade' | 'manual'
}

/**
 * EvaluationProcessor
 *
 * BullMQ worker — queue-დან job-ებს ამუშავებს.
 *
 * Debounce strategy:
 *   jobId = segmentId → BullMQ deduplicate-ს job-ებს.
 *   თუ იმავე segmentId-ზე 300ms-ში ახალი job მოვიდა,
 *   ძველი ჩაანაცვლებს (removeOnComplete + same jobId).
 *
 * Cascade:
 *   delta-ს შემდეგ ვათვალიერებთ სეგმენტებს, რომელებსაც
 *   in_segment წესი აქვთ ამ segmentId-ზე, და ვამატებთ
 *   მათ queue-ში.
 */
@Injectable()
@Processor(EVALUATION_QUEUE)
export class EvaluationProcessor extends WorkerHost {
  private readonly logger = new Logger(EvaluationProcessor.name);

  constructor(
    private readonly evaluator: EvaluatorService,
    private readonly deltaService: DeltaService,
    private readonly gateway: EventsGateway,
    @InjectRepository(Segment)
    private readonly segmentRepo: Repository<Segment>,
    @InjectRepository(SegmentRule)
    private readonly ruleRepo: Repository<SegmentRule>,
    @InjectQueue(EVALUATION_QUEUE)
    private readonly evalQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<EvalJobData>): Promise<void> {
    const { segmentId, triggeredBy } = job.data;

    const segment = await this.segmentRepo.findOne({
      where: { id: segmentId },
      relations: ['rules'],
    });

    if (!segment) {
      this.logger.warn(`Segment ${segmentId} not found, skipping`);
      return;
    }

    // სტატიკური სეგმენტის guard — არ ათვლი ავტომატურად
    if (segment.isFrozen) {
      this.logger.debug(
        `Segment "${segment.name}" is frozen (static) — skipping auto-eval`,
      );
      return;
    }

    this.logger.log(
      `Evaluating "${segment.name}" (trigger: ${triggeredBy ?? 'unknown'})`,
    );

    // 1. წესების მიხედვით ახალი სიმრავლის გათვლა
    const newMembers = await this.evaluator.evaluate(segment);

    // 2. Delta გამოთვლა + snapshot განახლება
    const delta = await this.deltaService.applyDelta(
      segmentId,
      newMembers,
      { triggeredBy },
    );

    // 3. UI-ს შეტყობინება WebSocket-ით (მხოლოდ თუ ცვლილება იყო)
    if (delta.added.length > 0 || delta.removed.length > 0) {
      this.gateway.emitDelta(delta);
    }

    // 4. Cascade — ვპოვებთ სეგმენტებს, რომლებსაც ეს სეგმენტი
    //    in_segment წესად აქვთ გამოყენებული
    await this.triggerDependents(segmentId);
  }

  /**
   * სეგმენტი A-ს delta-ს შემდეგ:
   * ვათვალიერებთ ყველა სეგმენტს, სადაც in_segment = A.id
   * და ვამატებთ მათ evaluation queue-ში.
   */
  private async triggerDependents(segmentId: string): Promise<void> {
    const dependentRules = await this.ruleRepo.find({
      where: { ruleType: 'in_segment' },
    });

    const toEval = dependentRules.filter((r) => {
      const val = typeof r.value === 'string'
        ? r.value.replace(/"/g, '')
        : r.value;
      return val === segmentId;
    });

    if (toEval.length === 0) return;

    const dependentSegIds = [...new Set(toEval.map((r) => r.segmentId))];

    this.logger.log(
      `Cascade: ${segmentId} → [${dependentSegIds.join(', ')}]`,
    );

    for (const depId of dependentSegIds) {
      await this.evalQueue.add(
        'evaluate',
        { segmentId: depId, triggeredBy: 'cascade' },
        {
          jobId: `eval-${depId}`,       // deduplication
          delay: 100,
          removeOnComplete: true,
          removeOnFail: 10,
        },
      );
    }
  }
}
