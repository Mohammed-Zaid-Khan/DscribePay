import { Body, Controller, Headers, HttpCode, Post } from '@nestjs/common';
import { CreatePaymentDto } from './create-payment.dto';
import { isSimulatedOutcome } from './outcome';
import { PaymentsService } from './payments.service';

@Controller('pay')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  /**
   * The optional X-Simulate-Outcome header (success | failed | timeout) lets the demo UI
   * pick an outcome. It is a header, not a body field, so it is not part of the payment
   * that idempotency compares; any other value is ignored and the outcome stays random.
   */
  @Post()
  @HttpCode(200)
  pay(@Body() body: CreatePaymentDto, @Headers('x-simulate-outcome') simulate?: string) {
    return this.payments.pay(body, isSimulatedOutcome(simulate) ? simulate : undefined);
  }
}
