import { usePaymentStore } from '../store/paymentStore';
import { formatDateTime, formatMoney } from '../utils/formatting';
import { StatusPill } from './StatusPill';

export function TransactionHistory() {
  const history = usePaymentStore((state) => state.history);
  const select = usePaymentStore((state) => state.selectTransaction);

  return (
    <section className="panel history" aria-labelledby="history-title">
      <h2 id="history-title">Transaction history</h2>
      {history.length === 0 ? (
        <p className="hint">Your payments will appear here.</p>
      ) : (
        <ul>
          {history.map((item) => (
            <li key={item.transactionId}>
              <button type="button" onClick={() => select(item.transactionId)}>
                <span className="history__amount">
                  {formatMoney(item.amountMinor, item.currency)}
                </span>
                <StatusPill status={item.status} />
                <span className="history__id">{item.transactionId}</span>
                <span className="history__time">{formatDateTime(item.createdAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
