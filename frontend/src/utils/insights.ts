import type {
  DayActivity,
  HistoryInsights,
  Outcome,
  OutcomeCounts,
  Transaction,
} from '../types/payment';

/** Chart order: success, then timeout between the two, so red and green never touch. */
export const OUTCOMES: Outcome[] = ['success', 'timeout', 'failed'];

export const OUTCOME_LABELS: Record<Outcome, string> = {
  success: 'Successful',
  timeout: 'Timed out',
  failed: 'Failed',
};

const DAY_COUNT = 7;
const SHORT_DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const LONG_DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

const emptyCounts = (): OutcomeCounts => ({ success: 0, timeout: 0, failed: 0 });

const isOutcome = (status: Transaction['status']): status is Outcome => status !== 'processing';

/** The local calendar date as YYYY-MM-DD, so a payment at 11 pm stays on its own day. */
export const localDateKey = (date: Date): string =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** The last seven days, oldest first and ending today, all at zero. */
const lastSevenDays = (now: Date): DayActivity[] =>
  Array.from({ length: DAY_COUNT }, (_, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (DAY_COUNT - 1 - index));
    return {
      date: localDateKey(day),
      label: SHORT_DAY.format(day),
      longLabel: LONG_DAY.format(day),
      total: 0,
      ...emptyCounts(),
    };
  });

/** Whole-number share of a total; 0 when there is nothing to share. */
export const percentOf = (part: number, total: number): number =>
  total === 0 ? 0 : Math.round((part / total) * 100);

export interface OutcomeSegment {
  outcome: Outcome;
  count: number;
  share: number;
}

/** The parts of the outcome bar, in chart order; an outcome at zero draws nothing. */
export const toSegments = (outcomes: OutcomeCounts, finished: number): OutcomeSegment[] =>
  OUTCOMES.filter((outcome) => outcomes[outcome] > 0).map((outcome) => ({
    outcome,
    count: outcomes[outcome],
    share: percentOf(outcomes[outcome], finished),
  }));

/** "2 payments: 1 successful, 1 failed" for a day's tooltip and accessible name. */
export const describeDay = (day: DayActivity): string => {
  if (day.total === 0) return `${day.longLabel}: no payments`;
  const parts = OUTCOMES.filter((outcome) => day[outcome] > 0).map(
    (outcome) => `${day[outcome]} ${OUTCOME_LABELS[outcome].toLowerCase()}`,
  );
  return `${day.longLabel}: ${day.total} payment${day.total === 1 ? '' : 's'}, ${parts.join(', ')}`;
};

/** Average response time as "2.1 s". */
export const formatSeconds = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

/** Everything the Insights section shows, worked out from the user's history. */
export const getInsights = (history: Transaction[], now = new Date()): HistoryInsights => {
  const outcomes = emptyCounts();
  const days = lastSevenDays(now);
  const dayByDate = new Map(days.map((day) => [day.date, day]));
  let responseTotal = 0;
  let timedAttempts = 0;
  let retried = 0;
  let rescued = 0;

  for (const transaction of history) {
    if (transaction.attempts > 1) {
      retried += 1;
      if (transaction.status === 'success') rescued += 1;
    }

    for (const attempt of transaction.attemptLog ?? []) {
      // A timeout is cut off by the app at 6 s, so it says nothing about how fast the gateway is.
      if ((attempt.status === 'success' || attempt.status === 'failed') && attempt.finishedAt) {
        const took = new Date(attempt.finishedAt).getTime() - new Date(attempt.startedAt).getTime();
        if (Number.isFinite(took) && took >= 0) {
          responseTotal += took;
          timedAttempts += 1;
        }
      }
    }

    if (!isOutcome(transaction.status)) continue;
    outcomes[transaction.status] += 1;

    const day = dayByDate.get(localDateKey(new Date(transaction.createdAt)));
    if (day) {
      day[transaction.status] += 1;
      day.total += 1;
    }
  }

  return {
    outcomes,
    finished: outcomes.success + outcomes.timeout + outcomes.failed,
    days,
    averageResponseMs: timedAttempts === 0 ? null : Math.round(responseTotal / timedAttempts),
    timedAttempts,
    retried,
    rescued,
  };
};
