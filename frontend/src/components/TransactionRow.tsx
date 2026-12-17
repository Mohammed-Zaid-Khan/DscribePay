import type { Transaction } from '../types/payment';
import { getCardLabel } from '../utils/cardType';
import { formatDateTime, formatMoney, formatRelativeTime, shortId } from '../utils/formatting';
import { CardTypeBadge } from './CardTypeBadge';
import { StatusPill } from './StatusPill';

interface TransactionRowProps {
  transaction: Transaction;
  now: number;
  onSelect: (id: string) => void;
}

export function TransactionRow({ transaction: item, now, onSelect }: TransactionRowProps) {
  return (
    <li>
      <button
        type="button"
        className={`row row--${item.status}`}
        onClick={() => onSelect(item.transactionId)}
        aria-label={`${formatMoney(item.amountMinor, item.currency)}, ${item.status}, ${getCardLabel(item.cardType)} ending ${item.cardLast4}, ${formatDateTime(item.createdAt)}. View details`}
      >
        <span className="row__brand" aria-hidden="true">
          <CardTypeBadge type={item.cardType} />
        </span>
        <span className="row__main">
          <span className="row__name">{item.cardholderName}</span>
          <span className="row__meta">
            •••• {item.cardLast4} · <span title={item.transactionId}>{shortId(item.transactionId)}</span>
          </span>
        </span>
        <span className="row__side">
          <span className="row__amount">{formatMoney(item.amountMinor, item.currency)}</span>
          <span className="row__time">
            <time dateTime={item.createdAt} title={formatDateTime(item.createdAt)}>
              {formatRelativeTime(item.createdAt, now)}
            </time>
          </span>
        </span>
        <span className="row__status">
          <StatusPill status={item.status} />
        </span>
      </button>
    </li>
  );
}
