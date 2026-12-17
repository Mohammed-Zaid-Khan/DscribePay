import { MAX_ATTEMPTS } from '../config';
import { useAutoFocus } from '../hooks/useAutoFocus';
import type { Transaction, TransactionStatus } from '../types/payment';
import { formatMoney } from '../utils/formatting';

type ResultStatus = Exclude<TransactionStatus, 'processing'>;

const CONTENT: Record<ResultStatus, { icon: string; title: string }> = {
  success: { icon: '✓', title: 'Payment successful' },
  failed: { icon: '✕', title: 'Payment failed' },
  timeout: { icon: '!', title: 'Payment timed out' },
};

interface StatusScreenProps {
  status: ResultStatus;
  transaction: Transaction;
  onRetry: () => void;
  onNewPayment: () => void;
  onEditDetails: () => void;
}

export function StatusScreen(props: StatusScreenProps) {
  const { status, transaction, onRetry, onNewPayment, onEditDetails } = props;
  const headingRef = useAutoFocus<HTMLHeadingElement>();

  const isSuccess = status === 'success';
  const canRetry = !isSuccess && transaction.attempts < MAX_ATTEMPTS;

  return (
    <section className={`panel status-screen status-screen--${status}`} aria-labelledby="result-title">
      <div className="status-screen__icon" aria-hidden="true">
        {CONTENT[status].icon}
      </div>
      <h2 id="result-title" ref={headingRef} tabIndex={-1} aria-describedby="result-message">
        {CONTENT[status].title}
      </h2>
      <div id="result-message">
        <p className="status-screen__amount">
          {formatMoney(transaction.amountMinor, transaction.currency)}
        </p>
        {transaction.failureReason && <p>{transaction.failureReason}</p>}
        {!isSuccess && (
          <p className="status-screen__attempts">
            Attempt {transaction.attempts} of {MAX_ATTEMPTS}
          </p>
        )}
        {!isSuccess && !canRetry && (
          <p className="status-screen__final">
            All {MAX_ATTEMPTS} attempts have been used. Please use another card or contact your bank.
          </p>
        )}
      </div>
      <p className="transaction-id">Transaction ID: {transaction.transactionId}</p>

      <div className="actions">
        {!isSuccess && (
          <>
            <button
              type="button"
              className="button button--primary"
              onClick={onRetry}
              disabled={!canRetry}
            >
              Retry payment
            </button>
            <button type="button" className="button" onClick={onEditDetails}>
              Edit details
            </button>
          </>
        )}
        <button type="button" className="button" onClick={onNewPayment}>
          New payment
        </button>
      </div>
    </section>
  );
}
