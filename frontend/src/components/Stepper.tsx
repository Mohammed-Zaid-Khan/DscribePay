import type { PaymentStatus } from '../types/payment';
import { CheckIcon } from './icons';

const STEPS = ['Details', 'Processing', 'Result'] as const;

const stepIndex = (status: PaymentStatus): number => {
  if (status === 'idle') return 0;
  if (status === 'processing') return 1;
  return 2;
};

/** Where the user is in the flow: details → processing → result. */
export function Stepper({ status }: { status: PaymentStatus }) {
  const current = stepIndex(status);
  const failed = status === 'failed' || status === 'timeout';

  return (
    <ol className="stepper" aria-label="Payment progress">
      {STEPS.map((label, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo';
        const isError = failed && index === 2;
        return (
          <li
            key={label}
            className={`stepper__step stepper__step--${state} ${isError ? 'stepper__step--error' : ''}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="stepper__marker" aria-hidden="true">
              {state === 'done' || (state === 'current' && status === 'success') ? (
                <CheckIcon size={14} strokeWidth={3} />
              ) : (
                index + 1
              )}
            </span>
            <span className="stepper__label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
