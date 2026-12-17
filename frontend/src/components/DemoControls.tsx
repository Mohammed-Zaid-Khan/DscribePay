import { useUiStore } from '../store/uiStore';
import type { DemoOutcome } from '../types/ui';

const OPTIONS: { value: DemoOutcome; label: string }[] = [
  { value: 'random', label: 'Random' },
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Fail' },
  { value: 'timeout', label: 'Timeout' },
];

/**
 * Lets a reviewer pick the next outcome instead of paying until one comes up.
 * Works with both the in-browser mock and the API (through a request header).
 */
export function DemoControls() {
  const outcome = useUiStore((state) => state.demoOutcome);
  const setOutcome = useUiStore((state) => state.setDemoOutcome);

  return (
    <details className="demo">
      <summary>
        Demo controls{' '}
        {outcome !== 'random' && <span className="demo__active">Forcing: {outcome}</span>}
      </summary>
      <fieldset className="demo__body">
        <legend>Next gateway outcome</legend>
        <div className="segmented">
          {OPTIONS.map(({ value, label }) => (
            <label key={value} className="segmented__option">
              <input
                type="radio"
                name="demo-outcome"
                value={value}
                checked={outcome === value}
                onChange={() => setOutcome(value)}
              />
              {label}
            </label>
          ))}
        </div>
        <p className="hint">Random follows the brief: 60% success, 25% failure, 15% timeout.</p>
      </fieldset>
    </details>
  );
}
