import { useRef } from 'react';
import { MAX_ATTEMPTS } from '../config';
import { useAutoFocus } from '../hooks/useAutoFocus';
import type { Transaction, TransactionStatus } from '../types/payment';
import { getRecoveryTip } from '../utils/errorMessages';
import { formatMoney } from '../utils/formatting';
import { printElement } from '../utils/print';
import { AttemptDots } from './AttemptDots';
import { Confetti } from './Confetti';
import { ArrowLeftIcon, ListIcon, PlusIcon, PrinterIcon, RetryIcon } from './icons';
import { ReceiptDetails } from './ReceiptDetails';

type ResultStatus = Exclude<TransactionStatus, 'processing'>;

const CONTENT: Record<ResultStatus, { title: string; subtitle: string }> = {
  success: { title: 'Payment successful', subtitle: 'A receipt is ready below.' },
  failed: { title: 'Payment failed', subtitle: 'Your card was not charged.' },
  timeout: { title: 'Payment timed out', subtitle: 'The bank did not answer within 6 seconds.' },
};

/** Animated circle with a mark that matches the outcome. */
function ResultIcon({ status }: { status: ResultStatus }) {
  return (
    <svg className="result-icon" viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle className="result-icon__circle" cx="26" cy="26" r="24" />
      {status === 'success' && <path className="result-icon__mark" d="M15 27l7 7 15-15" />}
      {status === 'failed' && <path className="result-icon__mark" d="M18 18l16 16M34 18L18 34" />}
      {status === 'timeout' && <path className="result-icon__mark" d="M26 14v13l8 5" />}
    </svg>
  );
}

interface StatusScreenProps {
  status: ResultStatus;
  transaction: Transaction;
  onRetry: () => void;
  onNewPayment: () => void;
  onEditDetails: () => void;
  onViewHistory: () => void;
}

export function StatusScreen(props: StatusScreenProps) {
  const { status, transaction, onRetry, onNewPayment, onEditDetails, onViewHistory } = props;
  const headingRef = useAutoFocus<HTMLHeadingElement>();
  const receiptRef = useRef<HTMLElement>(null);

  const isSuccess = status === 'success';
  const attemptsLeft = MAX_ATTEMPTS - transaction.attempts;
  const canRetry = !isSuccess && attemptsLeft > 0;
  const content = CONTENT[status];

  return (
    <section
      ref={receiptRef}
      className={`panel status-screen status-screen--${status}`}
      aria-labelledby="result-title"
    >
      {isSuccess && <Confetti />}
      <ResultIcon status={status} />
      <h2 id="result-title" ref={headingRef} tabIndex={-1} aria-describedby="result-message">
        {content.title}
      </h2>
      <div id="result-message" className="status-screen__message">
        <p className="status-screen__amount">
          {formatMoney(transaction.amountMinor, transaction.currency)}
        </p>
        <p className="muted">{content.subtitle}</p>

        {!isSuccess && (
          <div className={`callout callout--${status}`}>
            {transaction.failureReason && <strong>{transaction.failureReason}</strong>}
            <span>{getRecoveryTip(transaction.failureReason, canRetry)}</span>
          </div>
        )}
        {!isSuccess && (
          <AttemptDots
            attempts={transaction.attempts}
            log={transaction.attemptLog}
            status={transaction.status}
          />
        )}
        {!isSuccess && !canRetry && (
          <p className="status-screen__final" role="alert">
            All {MAX_ATTEMPTS} attempts have been used. Please use another card or contact your bank.
          </p>
        )}
      </div>

      <ReceiptDetails transaction={transaction} hideAmountAndStatus />

      <div className="actions no-print">
        {isSuccess ? (
          <>
            <button type="button" className="button button--primary" onClick={onNewPayment}>
              <PlusIcon size={16} /> New payment
            </button>
            <button
              type="button"
              className="button"
              onClick={() => printElement(receiptRef.current)}
            >
              <PrinterIcon size={16} /> Print receipt
            </button>
            <button type="button" className="button button--ghost" onClick={onViewHistory}>
              <ListIcon size={16} /> View transactions
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="button button--primary"
              onClick={onRetry}
              disabled={!canRetry}
            >
              <RetryIcon size={16} />
              {canRetry
                ? `Retry payment (${attemptsLeft} ${attemptsLeft === 1 ? 'try' : 'tries'} left)`
                : 'No retries left'}
            </button>
            <button type="button" className="button" onClick={onEditDetails}>
              <ArrowLeftIcon size={16} /> Edit details
            </button>
            <button type="button" className="button button--ghost" onClick={onNewPayment}>
              <PlusIcon size={16} /> New payment
            </button>
          </>
        )}
      </div>
    </section>
  );
}
