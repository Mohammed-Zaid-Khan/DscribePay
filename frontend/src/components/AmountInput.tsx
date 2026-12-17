import { CURRENCIES, QUICK_AMOUNTS } from '../config';
import type { Currency } from '../types/payment';
import { formatMoney } from '../utils/formatting';
import { FormField } from './FormField';

interface AmountInputProps {
  amount: string;
  currency: Currency;
  error?: string;
  valid: boolean;
  onAmountChange: (raw: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onQuickAmount: (major: number) => void;
  onBlur: () => void;
}

const SYMBOLS: Record<Currency, string> = { INR: '₹', USD: '$' };

export function AmountInput(props: AmountInputProps) {
  const { amount, currency, error, valid } = props;
  const { onAmountChange, onCurrencyChange, onQuickAmount, onBlur } = props;

  return (
    <div className="amount">
      <div className="amount__row">
        <FormField id="amount" label="Amount" error={error} valid={valid}>
          {(aria) => (
            <div className="amount__control">
              <span className="amount__symbol" aria-hidden="true">
                {SYMBOLS[currency]}
              </span>
              <input
                {...aria}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                value={amount}
                onChange={(event) => onAmountChange(event.target.value)}
                onBlur={onBlur}
              />
            </div>
          )}
        </FormField>

        <fieldset className="field currency">
          <legend>Currency</legend>
          <div className="segmented segmented--block">
            {CURRENCIES.map((code) => (
              <label key={code} className="segmented__option">
                <input
                  type="radio"
                  name="currency"
                  value={code}
                  checked={currency === code}
                  onChange={() => onCurrencyChange(code)}
                />
                {code}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="quick-amounts" role="group" aria-label="Quick amounts">
        {QUICK_AMOUNTS[currency].map((value) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={amount === String(value)}
            onClick={() => onQuickAmount(value)}
          >
            {formatMoney(value * 100, currency).replace(/\.00$/, '')}
          </button>
        ))}
      </div>
    </div>
  );
}
