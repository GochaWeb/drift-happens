import { Controller, Post, Body, Param } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../segments/transaction.entity';
import { Client } from '../segments/client.entity';
import { Segment } from '../segments/segment.entity';
import { EVALUATION_QUEUE } from '../evaluation/evaluation.processor';

/**
 * SimulationController
 *
 * სამი სიმულაციის სცენარი:
 * 1. POST /simulate/transaction  — კლიენტს ემატება ტრანზაქცია
 * 2. POST /simulate/advance-time — კლიენტის updated_at-ს N დღით გავიწევთ
 * 3. POST /simulate/field-update — კლიენტის სხვა ველის განახლება
 * 4. POST /simulate/bulk         — 50K-ის სიმულაცია (batch)
 *
 * ყველა შემთხვევაში affected segment-ებს evaluation queue-ში ვდებთ.
 */
@Controller('simulate')
export class SimulationController {
  constructor(
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(Segment)
    private readonly segmentRepo: Repository<Segment>,
    @InjectQueue(EVALUATION_QUEUE)
    private readonly evalQueue: Queue,
  ) {}

  // სცენარი 1: კლიენტს ემატება ახალი ტრანზაქცია
  @Post('transaction')
  async addTransaction(
    @Body() body: { clientId: string; amount: number },
  ) {
    const tx = this.txRepo.create({
      clientId: body.clientId,
      amount: body.amount,
    });
    await this.txRepo.save(tx);

    // ყველა dynamic სეგმენტი re-evaluation-ში
    await this.enqueueAllDynamic('simulation:transaction');

    return { ok: true, transaction: tx };
  }

  // სცენარი 2: დროის სიმულაცია — კლიენტის ბოლო ტრანზაქციის
  // თარიღს N დღით წარსულში გადავწევთ
  @Post('advance-time')
  async advanceTime(
    @Body() body: { clientId: string; daysForward: number },
  ) {
    // ყველა ამ კლიენტის ტრანზაქციის occurred_at-ს N დღე გამოვაკლებთ
    await this.txRepo
      .createQueryBuilder()
      .update(Transaction)
      .set({
        occurredAt: () =>
          `occurred_at - INTERVAL '${body.daysForward} days'`,
      })
      .where('client_id = :id', { id: body.clientId })
      .execute();

    await this.enqueueAllDynamic('simulation:advance-time');

    return { ok: true, message: `Moved ${body.daysForward} days back` };
  }

  // სცენარი 3: კლიენტის ველის განახლება
  @Post('field-update')
  async fieldUpdate(
    @Body() body: { clientId: string; field: string; value: any },
  ) {
    // მხოლოდ safe ველების განახლება
    const allowed = ['status', 'totalSpent'];
    if (!allowed.includes(body.field)) {
      return { ok: false, error: 'Field not allowed' };
    }

    await this.clientRepo.update(body.clientId, {
      [body.field]: body.value,
    });

    await this.enqueueAllDynamic('simulation:field-update');

    return { ok: true };
  }

  // სცენარი 4: bulk სიმულაცია — batch-ად ვამატებთ ტრანზაქციებს
  @Post('bulk')
  async bulkSimulate(
    @Body() body: { count?: number },
  ) {
    const count = Math.min(body.count ?? 100, 1000);
    const clients = await this.clientRepo.find({ take: count });

    // batch insert — chunk-ებად (1000-ზე მეტი ჯერ)
    const CHUNK = 200;
    for (let i = 0; i < clients.length; i += CHUNK) {
      const chunk = clients.slice(i, i + CHUNK);
      const txs = chunk.map((c) =>
        this.txRepo.create({
          clientId: c.id,
          amount: Math.round(Math.random() * 500 + 50),
        }),
      );
      await this.txRepo.save(txs);
    }

    // evaluation-ს debounce-ით ვააქტიურებთ
    await this.enqueueAllDynamic('simulation:bulk', 500);

    return { ok: true, processed: clients.length };
  }

  // ყველა dynamic სეგმენტი queue-ში — deduplication jobId-ით
  private async enqueueAllDynamic(
    triggeredBy: string,
    delay = 300,
  ): Promise<void> {
    const segments = await this.segmentRepo.find({
      where: { type: 'dynamic' },
    });

    for (const seg of segments) {
      await this.evalQueue.add(
        'evaluate',
        { segmentId: seg.id, triggeredBy },
        {
          jobId: `eval-${seg.id}`,  // deduplication: იმავე job replace-ს
          delay,
          removeOnComplete: true,
          removeOnFail: 10,
        },
      );
    }
  }
}
