import { MERCHANT } from '../config';
import type { Currency } from '../types/payment';
import { formatMoney } from '../utils/formatting';
import { LockIcon, ShieldIcon } from './icons';

interface OrderSummaryProps {
  amountMinor: number;
  currency: Currency;
}

/** Who is being paid and how much, so the user always knows what they are confirming. */
export function OrderSummary({ amountMinor, currency }: OrderSummaryProps) {
  const total = amountMinor > 0 ? formatMoney(amountMinor, currency) : '—';

  return (
    <section className="summary" aria-labelledby="summary-title">
      <div className="summary__merchant">
        <span className="summary__avatar" aria-hidden="true">
          {MERCHANT.initials}
        </span>
        <div>
          <h2 id="summary-title" className="summary__name">
            {MERCHANT.name}
          </h2>
          <p className="summary__desc">{MERCHANT.description}</p>
        </div>
      </div>

      <dl className="summary__lines">
        <div>
          <dt>Subtotal</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>Processing fee</dt>
          <dd>Free</dd>
        </div>
        <div className="summary__total">
          <dt>Total due</dt>
          <dd aria-live="polite">{total}</dd>
        </div>
      </dl>

      <ul className="trust">
        <li>
          <LockIcon size={15} /> Encrypted connection
        </li>
        <li>
          <ShieldIcon size={15} /> Card number and CVV never leave this page
        </li>
      </ul>
    </section>
  );
}
