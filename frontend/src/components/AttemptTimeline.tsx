import type { AttemptRecord } from '../types/payment';
import { formatDateTime, formatDuration } from '../utils/formatting';
import { StatusPill } from './StatusPill';

/** Every try under one transaction ID, oldest first. */
export function AttemptTimeline({ log }: { log: AttemptRecord[] }) {
  return (
    <ol className="timeline">
      {log.map((entry) => (
        <li key={entry.attempt} className={`timeline__item timeline__item--${entry.status}`}>
          <span className="timeline__dot" aria-hidden="true" />
          <div className="timeline__content">
            <div className="timeline__top">
              <strong>Attempt {entry.attempt}</strong>
              <StatusPill status={entry.status} />
            </div>
            {entry.message && <p className="timeline__message">{entry.message}</p>}
            <p className="timeline__time">
              {formatDateTime(entry.startedAt)}
              {entry.finishedAt && ` · took ${formatDuration(entry.startedAt, entry.finishedAt)}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
