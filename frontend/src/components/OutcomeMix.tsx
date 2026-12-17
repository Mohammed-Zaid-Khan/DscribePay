import type { OutcomeCounts } from '../types/payment';
import { OUTCOMES, OUTCOME_LABELS, percentOf, toSegments } from '../utils/insights';

/** Below this share a block is too narrow for its percentage; the legend still has it. */
const MIN_LABELLED_SHARE = 12;

interface OutcomeMixProps {
  outcomes: OutcomeCounts;
  finished: number;
}

/** One bar split into successful, timed-out and failed payments, with a legend. */
export function OutcomeMix({ outcomes, finished }: OutcomeMixProps) {
  const segments = toSegments(outcomes, finished);
  const summary = segments
    .map(({ outcome, count, share }) => `${OUTCOME_LABELS[outcome]} ${count} (${share}%)`)
    .join(', ');

  return (
    <article className="insight insight--mix" aria-labelledby="mix-title">
      <header className="insight__head">
        <h3 id="mix-title">Outcomes</h3>
        <span className="insight__sub">
          {finished} finished payment{finished === 1 ? '' : 's'}
        </span>
      </header>

      <div className="mix" role="img" aria-label={`Outcomes: ${summary}`}>
        {segments.map(({ outcome, count, share }) => (
          <span
            key={outcome}
            className={`mix__part mix__part--${outcome}`}
            style={{ flexGrow: count }}
          >
            {share >= MIN_LABELLED_SHARE && <span className="mix__share">{share}%</span>}
            <span className="chart-tip" aria-hidden="true">
              <strong>{OUTCOME_LABELS[outcome]}</strong>
              {count} · {share}%
            </span>
          </span>
        ))}
      </div>

      <ul className="legend legend--rows">
        {OUTCOMES.map((outcome) => (
          <li key={outcome} className="legend__item">
            <span className={`legend__swatch legend__swatch--${outcome}`} aria-hidden="true" />
            <span className="legend__name">{OUTCOME_LABELS[outcome]}</span>
            <span className="legend__value">
              {outcomes[outcome]}
              <span className="muted"> · {percentOf(outcomes[outcome], finished)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
