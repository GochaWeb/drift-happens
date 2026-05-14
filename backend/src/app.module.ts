import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { SegmentsModule } from './segments/segments.module';
import { EvaluationModule } from './evaluation/evaluation.module';
import { SimulationModule } from './simulation/simulation.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: false, // schema SQL-ში განვსაზღვრეთ
    }),

    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: Number(process.env.REDIS_PORT ?? 6379),
      },
    }),

    SegmentsModule,
    EvaluationModule,
    SimulationModule,
    EventsModule,
  ],
})
export class AppModule {}
