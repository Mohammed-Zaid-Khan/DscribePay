import { checkPasswordRules, passwordStrength } from '../utils/authValidation';
import { CheckIcon } from './icons';

/** A four-step strength meter plus a live checklist of the password rules. */
export function PasswordStrength({ id, password }: { id: string; password: string }) {
  const rules = checkPasswordRules(password);
  const { level, label } = passwordStrength(password);

  return (
    <div id={id} className={`strength strength--${level}`}>
      <div className="strength__head">
        <div className="strength__bars" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <span key={step} className={step <= level ? 'is-on' : ''} />
          ))}
        </div>
        <span className="strength__label" aria-live="polite">
          {password ? label : 'Password strength'}
        </span>
      </div>
      <ul className="strength__rules">
        {rules.map((rule) => (
          <li key={rule.id} className={rule.met ? 'is-met' : ''}>
            <span className="strength__dot" aria-hidden="true">
              {rule.met && <CheckIcon size={11} strokeWidth={3.5} />}
            </span>
            {rule.label}
            <span className="sr-only">{rule.met ? ' (done)' : ' (missing)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
