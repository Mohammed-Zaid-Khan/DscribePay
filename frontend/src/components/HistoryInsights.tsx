import type { HistoryInsights as Insights } from '../types/payment';
import { formatSeconds, percentOf } from '../utils/insights';
import { ActivityChart } from './ActivityChart';
import { ClockIcon, RetryIcon } from './icons';
import { OutcomeMix } from './OutcomeMix';

/** Charts and figures about the user's payments, above the transaction list. */
export function HistoryInsights({ insights }: { insights: Insights }) {
  const { averageResponseMs, timedAttempts, retried, rescued } = insights;
  const rescueShare = percentOf(rescued, retried);

  return (
    <section className="insights" aria-labelledby="insights-title">
      <div className="insights__head">
        <h2 id="insights-title">Insights</h2>
        <p className="muted">From the payments saved in this browser.</p>
      </div>

      <div className="insights__grid">
        <OutcomeMix outcomes={insights.outcomes} finished={insights.finished} />
        <ActivityChart days={insights.days} />

        <div className="insights__tiles">
          <article className="insight insight--tile">
            <span className="insight__icon" aria-hidden="true">
              <ClockIcon size={18} />
            </span>
            <h3 className="insight__label">Average response</h3>
            <strong className="insight__value">
              {averageResponseMs === null ? '–' : formatSeconds(averageResponseMs)}
            </strong>
            <p className="insight__note">
              {averageResponseMs === null
                ? 'No answered attempts yet.'
                : `Across ${timedAttempts} answered attempt${timedAttempts === 1 ? '' : 's'}. Timeouts are left out.`}
            </p>
          </article>

          <article className="insight insight--tile">
            <span className="insight__icon" aria-hidden="true">
              <RetryIcon size={18} />
            </span>
            <h3 className="insight__label">Rescued by retry</h3>
            <strong className="insight__value">{retried === 0 ? '–' : `${rescued} of ${retried}`}</strong>
            {retried > 0 && (
              <span
                className="insight__meter"
                role="meter"
                aria-label="Retried payments that succeeded"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={rescueShare}
                aria-valuetext={`${rescueShare}%`}
              >
                <span style={{ width: `${rescueShare}%` }} />
              </span>
            )}
            <p className="insight__note">
              {retried === 0
                ? 'No payment has needed a retry yet.'
                : 'Payments that needed a retry and then went through.'}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
