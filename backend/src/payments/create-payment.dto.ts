import { IsIn, IsInt, IsString, IsUUID, Length, Matches, Max, Min } from 'class-validator';
import type { CardType, Currency, PaymentInput } from './payment.types';

export class CreatePaymentDto implements PaymentInput {
  @IsUUID()
  transactionId: string;

  @IsInt()
  @Min(100)
  @Max(100_000_000)
  amountMinor: number;

  @IsIn(['INR', 'USD'])
  currency: Currency;

  @IsString()
  @Length(2, 60)
  cardholderName: string;

  @IsIn(['visa', 'mastercard', 'amex'])
  cardType: CardType;

  @Matches(/^\d{4}$/)
  cardLast4: string;
}
