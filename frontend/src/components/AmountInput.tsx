import { CURRENCIES } from '../config';
import type { Currency } from '../types/payment';
import { FormField } from './FormField';

interface AmountInputProps {
  amount: string;
  currency: Currency;
  error?: string;
  onAmountChange: (raw: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onBlur: () => void;
}

export function AmountInput(props: AmountInputProps) {
  const { amount, currency, error, onAmountChange, onCurrencyChange, onBlur } = props;

  return (
    <div className="amount-row">
      <div className="field">
        <label htmlFor="currency">Currency</label>
        <select
          id="currency"
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value as Currency)}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>
      <FormField id="amount" label="Amount" error={error}>
        {(aria) => (
          <input
            {...aria}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
            onBlur={onBlur}
          />
        )}
      </FormField>
    </div>
  );
}
