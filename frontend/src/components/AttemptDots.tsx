import { MAX_ATTEMPTS } from '../config';
import type { AttemptRecord, TransactionStatus } from '../types/payment';

interface AttemptDotsProps {
  attempts: number;
  log?: AttemptRecord[];
  /** Used for the latest attempt when there is no log (older saved history). */
  status: TransactionStatus;
}

/** "Attempt 2 of 3" as text, with one coloured dot per attempt. */
export function AttemptDots({ attempts, log, status }: AttemptDotsProps) {
  const states = Array.from({ length: MAX_ATTEMPTS }, (_, index) => {
    if (index >= attempts) return 'unused';
    return log?.[index]?.status ?? (index === attempts - 1 ? status : 'failed');
  });

  return (
    <div className="attempts">
      <span className="attempts__dots" aria-hidden="true">
        {states.map((state, index) => (
          <span key={index} className={`attempts__dot attempts__dot--${state}`} />
        ))}
      </span>
      <span className="attempts__label">
        Attempt {attempts} of {MAX_ATTEMPTS}
      </span>
    </div>
  );
}
