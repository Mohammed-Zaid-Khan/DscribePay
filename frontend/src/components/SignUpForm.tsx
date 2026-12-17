import type { CSSProperties, FormEvent } from 'react';
import { useAuthActions } from '../hooks/useAuthActions';
import { useAuthForm } from '../hooks/useAuthForm';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { useAuthStore } from '../store/authStore';
import type { SignUpValues } from '../types/auth';
import { validateSignUp } from '../utils/authValidation';
import { FormField } from './FormField';
import { UserPlusIcon } from './icons';
import { PasswordInput } from './PasswordInput';
import { PasswordStrength } from './PasswordStrength';

const step = (i: number) => ({ '--i': i }) as CSSProperties;
const STRENGTH_ID = 'signup-strength';

interface SignUpFormProps {
  onInvalid: () => void;
  onSwitch: () => void;
}

export function SignUpForm({ onInvalid, onSwitch }: SignUpFormProps) {
  const { signUp } = useAuthActions();
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const nameRef = useAutoFocus<HTMLInputElement>();
  const form = useAuthForm<SignUpValues>(
    { name: '', email: '', password: '', confirmPassword: '' },
    validateSignUp,
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.touchAll();
    if (!form.isValid) {
      onInvalid();
      return;
    }
    void signUp(form.values);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate aria-labelledby="auth-title">
      <div className="enter" style={step(0)}>
        <h1 id="auth-title">Create your account</h1>
        <p className="muted">All fields are required.</p>
      </div>

      <div className="enter" style={step(1)}>
        <FormField
          id="signup-name"
          label="Full name"
          error={form.errorFor('name')}
          valid={form.isValidField('name')}
          required
        >
          {(aria) => (
            <input
              {...aria}
              ref={nameRef}
              type="text"
              autoComplete="name"
              placeholder="Asha Rao"
              value={form.values.name}
              onChange={(event) => form.update('name', event.target.value)}
              onBlur={() => form.touch('name')}
            />
          )}
        </FormField>
      </div>

      <div className="enter" style={step(2)}>
        <FormField
          id="signup-email"
          label="Email"
          error={form.errorFor('email')}
          valid={form.isValidField('email')}
          required
        >
          {(aria) => (
            <input
              {...aria}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.values.email}
              onChange={(event) => form.update('email', event.target.value)}
              onBlur={() => form.touch('email')}
            />
          )}
        </FormField>
      </div>

      <div className="enter" style={step(3)}>
        <FormField id="signup-password" label="Password" error={form.errorFor('password')} required>
          {(aria) => (
            <PasswordInput
              id="signup-password"
              aria={{
                ...aria,
                'aria-describedby': [aria['aria-describedby'], STRENGTH_ID].filter(Boolean).join(' '),
              }}
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={form.values.password}
              onChange={(value) => form.update('password', value)}
              onBlur={() => form.touch('password')}
            />
          )}
        </FormField>
        <PasswordStrength id={STRENGTH_ID} password={form.values.password} />
      </div>

      <div className="enter" style={step(4)}>
        <FormField
          id="signup-confirm"
          label="Confirm password"
          error={form.errorFor('confirmPassword')}
          valid={Boolean(form.values.confirmPassword) && !form.errors.confirmPassword}
          required
        >
          {(aria) => (
            <PasswordInput
              id="signup-confirm"
              aria={aria}
              autoComplete="new-password"
              placeholder="Type it again"
              value={form.values.confirmPassword}
              onChange={(value) => form.update('confirmPassword', value)}
              onBlur={() => form.touch('confirmPassword')}
            />
          )}
        </FormField>
      </div>

      <div className="auth-form__actions enter" style={step(5)}>
        <button type="submit" className="button button--primary button--pay" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner spinner--small" aria-hidden="true" /> Creating account…
            </>
          ) : (
            <>
              <UserPlusIcon size={16} /> Create account
            </>
          )}
        </button>
      </div>

      <p className="auth-form__switch enter" style={step(6)}>
        Already have an account?{' '}
        <button type="button" className="link-button" onClick={onSwitch}>
          Sign in
        </button>
      </p>
    </form>
  );
}
