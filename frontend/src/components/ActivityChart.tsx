import type { DayActivity } from '../types/payment';
import { describeDay, OUTCOMES, OUTCOME_LABELS } from '../utils/insights';

/** Payments per day for the last week, stacked by outcome, with a table view. */
export function ActivityChart({ days }: { days: DayActivity[] }) {
  const max = Math.max(1, ...days.map((day) => day.total));
  const weekTotal = days.reduce((sum, day) => sum + day.total, 0);
  const today = days[days.length - 1]?.date;

  return (
    <article className="insight insight--days" aria-labelledby="days-title">
      <header className="insight__head">
        <h3 id="days-title">Last 7 days</h3>
        <span className="insight__sub">
          {weekTotal} payment{weekTotal === 1 ? '' : 's'}
        </span>
      </header>

      <ul className="legend" aria-hidden="true">
        {OUTCOMES.map((outcome) => (
          <li key={outcome} className="legend__item">
            <span className={`legend__swatch legend__swatch--${outcome}`} />
            <span className="legend__name">{OUTCOME_LABELS[outcome]}</span>
          </li>
        ))}
      </ul>

      {weekTotal === 0 ? (
        <p className="insight__empty muted">No payments in the last 7 days.</p>
      ) : (
        <ol className="columns" aria-label="Payments per day">
          {days.map((day) => (
            <li
              key={day.date}
              className={day.date === today ? 'columns__day columns__day--today' : 'columns__day'}
              tabIndex={day.total > 0 ? 0 : undefined}
              aria-label={describeDay(day)}
            >
              <span className="columns__plot" aria-hidden="true">
                {day.total > 0 && (
                  <span className="columns__stack" style={{ height: `${(day.total / max) * 100}%` }}>
                    <span className="columns__total">{day.total}</span>
                    {OUTCOMES.filter((outcome) => day[outcome] > 0).map((outcome) => (
                      <span
                        key={outcome}
                        className={`columns__part columns__part--${outcome}`}
                        style={{ flexGrow: day[outcome] }}
                      />
                    ))}
                  </span>
                )}
              </span>
              <span className="columns__label" aria-hidden="true">
                {day.label}
              </span>
              {day.total > 0 && (
                <span className="chart-tip" aria-hidden="true">
                  <strong>{day.longLabel}</strong>
                  {OUTCOMES.map((outcome) => (
                    <span key={outcome} className="chart-tip__row">
                      <span className={`legend__swatch legend__swatch--${outcome}`} />
                      {OUTCOME_LABELS[outcome]} <b>{day[outcome]}</b>
                    </span>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}

      <details className="chart-table">
        <summary>View as table</summary>
        <div className="chart-table__scroll">
          <table>
            <caption className="sr-only">Payments per day for the last 7 days</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                {OUTCOMES.map((outcome) => (
                  <th key={outcome} scope="col">
                    {OUTCOME_LABELS[outcome]}
                  </th>
                ))}
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.date}>
                  <th scope="row">{day.longLabel}</th>
                  {OUTCOMES.map((outcome) => (
                    <td key={outcome}>{day[outcome]}</td>
                  ))}
                  <td>{day.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}
