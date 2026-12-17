import { MAX_ATTEMPTS, SLOW_NOTICE_MS } from '../config';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { useDelayedFlag } from '../hooks/useDelayedFlag';
import type { Transaction } from '../types/payment';
import { formatMoney } from '../utils/formatting';

export function ProcessingScreen({ transaction }: { transaction: Transaction }) {
  const headingRef = useAutoFocus<HTMLHeadingElement>();
  const isSlow = useDelayedFlag(SLOW_NOTICE_MS);

  return (
    <section className="panel status-screen">
      <div className="spinner" aria-hidden="true" />
      <h2 ref={headingRef} tabIndex={-1}>
        Processing your payment
      </h2>
      <p>
        {formatMoney(transaction.amountMinor, transaction.currency)} · Attempt {transaction.attempts}{' '}
        of {MAX_ATTEMPTS}
      </p>
      <p role="status">
        {isSlow
          ? 'This is taking longer than usual. Please keep this page open.'
          : 'Please do not refresh or close this page.'}
      </p>
    </section>
  );
}
