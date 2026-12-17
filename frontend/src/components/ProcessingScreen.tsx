import { MAX_ATTEMPTS, SLOW_NOTICE_MS } from '../config';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { useElapsed } from '../hooks/useElapsed';
import type { Transaction } from '../types/payment';
import { getCardLabel } from '../utils/cardType';
import { formatMoney } from '../utils/formatting';
import { getProcessingView } from '../utils/processing';
import { CheckIcon } from './icons';

export function ProcessingScreen({ transaction }: { transaction: Transaction }) {
  const headingRef = useAutoFocus<HTMLHeadingElement>();
  // updatedAt is set when the current attempt starts.
  const elapsed = useElapsed(transaction.updatedAt);
  const { stages, timeUsed, secondsLeft } = getProcessingView(elapsed);
  const isSlow = elapsed >= SLOW_NOTICE_MS;

  return (
    <section className="panel status-screen status-screen--processing" aria-busy="true">
      <div className="pulse" aria-hidden="true">
        <span className="spinner" />
      </div>
      <h2 ref={headingRef} tabIndex={-1}>
        Processing your payment
      </h2>
      <p className="status-screen__amount">
        {formatMoney(transaction.amountMinor, transaction.currency)}
      </p>
      <p className="muted">
        {getCardLabel(transaction.cardType)} •••• {transaction.cardLast4} · Attempt{' '}
        {transaction.attempts} of {MAX_ATTEMPTS}
      </p>

      <ol className="stages">
        {stages.map(({ label, state }) => (
          <li key={label} className={`stages__item stages__item--${state}`}>
            <span className="stages__marker" aria-hidden="true">
              {state === 'done' ? <CheckIcon size={12} strokeWidth={3} /> : null}
            </span>
            {label}
            {state === 'done' && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ol>

      <div className="timer" aria-hidden="true">
        <div className="timer__bar">
          <span style={{ transform: `scaleX(${timeUsed})` }} />
        </div>
        <span className="timer__label">
          {secondsLeft > 0 ? `Bank response limit: ${secondsLeft}s` : 'Cancelling…'}
        </span>
      </div>

      <p role="status" className={isSlow ? 'notice notice--slow' : 'notice'}>
        {isSlow
          ? 'This is taking longer than usual. Please keep this page open.'
          : 'Please do not refresh or close this page.'}
      </p>
    </section>
  );
}
