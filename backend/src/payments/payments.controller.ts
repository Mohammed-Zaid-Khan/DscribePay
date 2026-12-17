import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { CreatePaymentDto } from './create-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('pay')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post()
  @HttpCode(200)
  pay(@Body() body: CreatePaymentDto) {
    return this.payments.pay(body);
  }
}
