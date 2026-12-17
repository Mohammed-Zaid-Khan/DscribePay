import type { HistoryStats as Stats } from '../types/payment';
import { formatMoney } from '../utils/formatting';

/** Headline numbers above the list. */
export function HistoryStats({ stats }: { stats: Stats }) {
  const items = [
    { label: 'Transactions', value: String(stats.total) },
    { label: 'Success rate', value: `${stats.successRate}%`, meter: stats.successRate },
    { label: 'Collected (INR)', value: formatMoney(stats.volume.INR, 'INR') },
    { label: 'Collected (USD)', value: formatMoney(stats.volume.USD, 'USD') },
  ];

  return (
    <ul className="stats" aria-label="Summary">
      {items.map(({ label, value, meter }) => (
        <li key={label} className="stat">
          <span className="stat__label">{label}</span>
          <strong className="stat__value">{value}</strong>
          {meter !== undefined && (
            <span className="stat__meter" aria-hidden="true">
              <span style={{ width: `${meter}%` }} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
