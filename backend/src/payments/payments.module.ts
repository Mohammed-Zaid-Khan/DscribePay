import { Logger, Module } from '@nestjs/common';
import { InMemoryPaymentsRepository } from './in-memory.repository';
import { PaymentsController } from './payments.controller';
import { PaymentsRepository } from './payments.repository';
import { PaymentsService } from './payments.service';
import { PostgresPaymentsRepository } from './postgres.repository';

@Module({
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    {
      provide: PaymentsRepository,
      useFactory: () => {
        const url = process.env.DATABASE_URL;
        if (url) return new PostgresPaymentsRepository(url);
        new Logger('Payments').warn('DATABASE_URL is not set: keeping payments in memory');
        return new InMemoryPaymentsRepository();
      },
    },
  ],
})
export class PaymentsModule {}
