import type { FormEvent } from 'react';
import { useAutoFocus } from '../hooks/useAutoFocus';
import type { PaymentFormController } from '../hooks/usePaymentForm';
import type { PaymentDetails } from '../types/payment';
import { formatMoney, toMinorUnits } from '../utils/formatting';
import { toPaymentDetails } from '../utils/validation';
import { AmountInput } from './AmountInput';
import { CardInput } from './CardInput';
import { FormField } from './FormField';
import { LockIcon } from './icons';
import { TestCardPicker } from './TestCardPicker';

interface PaymentFormProps {
  form: PaymentFormController;
  /** True when the user comes back from a result screen. */
  focusOnMount: boolean;
  /** Payments are paused while the browser is offline. */
  isOnline: boolean;
  onSubmit: (details: PaymentDetails) => void;
}

export function PaymentForm({ form, focusOnMount, isOnline, onSubmit }: PaymentFormProps) {
  const { values, errors, cardType, cvvLength, isValid, progress, isFieldValid } = form;
  const { setField, setCurrency, setAmount, fillTestCard, focus, touch } = form;
  const nameRef = useAutoFocus<HTMLInputElement>(focusOnMount);
  const canSubmit = isValid && isOnline;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSubmit(toPaymentDetails(values));
  };

  const payLabel = isValid
    ? `Pay ${formatMoney(toMinorUnits(values.amount), values.currency)}`
    : 'Complete the form to pay';

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate aria-labelledby="form-title">
      <div className="panel__head">
        <h2 id="form-title">Payment details</h2>
        <div
          className="form-progress"
          role="progressbar"
          aria-label="Form completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <span style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <TestCardPicker onPick={fillTestCard} />

      <FormField
        id="cardholderName"
        label="Cardholder name"
        error={errors.cardholderName}
        valid={isFieldValid('cardholderName')}
      >
        {(aria) => (
          <input
            {...aria}
            ref={nameRef}
            autoComplete="cc-name"
            placeholder="Name as on card"
            value={values.cardholderName}
            onChange={(event) => setField('cardholderName', event.target.value)}
            onFocus={() => focus('cardholderName')}
            onBlur={() => touch('cardholderName')}
          />
        )}
      </FormField>

      <CardInput
        value={values.cardNumber}
        cardType={cardType}
        error={errors.cardNumber}
        valid={isFieldValid('cardNumber')}
        onChange={(raw) => setField('cardNumber', raw)}
        onFocus={() => focus('cardNumber')}
        onBlur={() => touch('cardNumber')}
      />

      <div className="field-pair">
        <FormField id="expiry" label="Expiry (MM/YY)" error={errors.expiry} valid={isFieldValid('expiry')}>
          {(aria) => (
            <input
              {...aria}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={values.expiry}
              onChange={(event) => setField('expiry', event.target.value)}
              onFocus={() => focus('expiry')}
              onBlur={() => touch('expiry')}
            />
          )}
        </FormField>
        <FormField
          id="cvv"
          label={cardType === 'amex' ? 'CID (4 digits)' : 'CVV'}
          error={errors.cvv}
          valid={isFieldValid('cvv')}
          hint={cardType === 'amex' ? 'On the front of the card' : 'On the back of the card'}
        >
          {(aria) => (
            <input
              {...aria}
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={cvvLength}
              placeholder={'•'.repeat(cvvLength)}
              value={values.cvv}
              onChange={(event) => setField('cvv', event.target.value)}
              onFocus={() => focus('cvv')}
              onBlur={() => touch('cvv')}
            />
          )}
        </FormField>
      </div>

      <AmountInput
        amount={values.amount}
        currency={values.currency}
        error={errors.amount}
        valid={isFieldValid('amount')}
        onAmountChange={(raw) => setField('amount', raw)}
        onCurrencyChange={setCurrency}
        onQuickAmount={setAmount}
        onBlur={() => touch('amount')}
      />

      <button type="submit" className="button button--primary button--pay" disabled={!canSubmit}>
        <LockIcon size={16} />
        {payLabel}
      </button>
      <p className="secure-note">
        Payments are simulated. No real card is charged and no money moves.
      </p>
    </form>
  );
}
