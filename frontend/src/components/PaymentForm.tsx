import type { FormEvent } from 'react';
import { useAutoFocus } from '../hooks/useAutoFocus';
import type { PaymentFormController } from '../hooks/usePaymentForm';
import type { PaymentDetails } from '../types/payment';
import { formatMoney, toMinorUnits } from '../utils/formatting';
import { toPaymentDetails } from '../utils/validation';
import { AmountInput } from './AmountInput';
import { CardInput } from './CardInput';
import { FormField } from './FormField';

interface PaymentFormProps {
  form: PaymentFormController;
  /** True when the user comes back from a result screen. */
  focusOnMount: boolean;
  onSubmit: (details: PaymentDetails) => void;
}

export function PaymentForm({ form, focusOnMount, onSubmit }: PaymentFormProps) {
  const { values, errors, cardType, cvvLength, isValid, setField, setCurrency, touch } = form;
  const nameRef = useAutoFocus<HTMLInputElement>(focusOnMount);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isValid) onSubmit(toPaymentDetails(values));
  };

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>Payment details</h2>

      <FormField id="cardholderName" label="Cardholder name" error={errors.cardholderName}>
        {(aria) => (
          <input
            {...aria}
            ref={nameRef}
            autoComplete="cc-name"
            placeholder="Asha Rao"
            value={values.cardholderName}
            onChange={(event) => setField('cardholderName', event.target.value)}
            onBlur={() => touch('cardholderName')}
          />
        )}
      </FormField>

      <CardInput
        value={values.cardNumber}
        cardType={cardType}
        error={errors.cardNumber}
        onChange={(raw) => setField('cardNumber', raw)}
        onBlur={() => touch('cardNumber')}
      />

      <div className="field-pair">
        <FormField id="expiry" label="Expiry (MM/YY)" error={errors.expiry}>
          {(aria) => (
            <input
              {...aria}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={values.expiry}
              onChange={(event) => setField('expiry', event.target.value)}
              onBlur={() => touch('expiry')}
            />
          )}
        </FormField>
        <FormField id="cvv" label="CVV" error={errors.cvv}>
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
              onBlur={() => touch('cvv')}
            />
          )}
        </FormField>
      </div>

      <AmountInput
        amount={values.amount}
        currency={values.currency}
        error={errors.amount}
        onAmountChange={(raw) => setField('amount', raw)}
        onCurrencyChange={setCurrency}
        onBlur={() => touch('amount')}
      />

      <button type="submit" className="button button--primary" disabled={!isValid}>
        {isValid ? `Pay ${formatMoney(toMinorUnits(values.amount), values.currency)}` : 'Pay now'}
      </button>
      <p className="hint">Test card: 4242 4242 4242 4242, any future expiry, any CVV.</p>
    </form>
  );
}
