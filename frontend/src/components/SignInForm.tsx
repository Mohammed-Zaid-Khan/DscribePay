import type { CSSProperties, FormEvent } from 'react';
import { useAuthActions } from '../hooks/useAuthActions';
import { useAuthForm } from '../hooks/useAuthForm';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { pickDemoCredentials } from '../services/mockAuth';
import { useAuthStore } from '../store/authStore';
import type { Credentials } from '../types/auth';
import { validateSignIn } from '../utils/authValidation';
import { FormField } from './FormField';
import { LockIcon } from './icons';
import { PasswordInput } from './PasswordInput';

const step = (i: number) => ({ '--i': i }) as CSSProperties;

interface SignInFormProps {
  onInvalid: () => void;
  onSwitch: () => void;
}

export function SignInForm({ onInvalid, onSwitch }: SignInFormProps) {
  const { signIn } = useAuthActions();
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const emailRef = useAutoFocus<HTMLInputElement>();
  const form = useAuthForm<Credentials>({ email: '', password: '' }, validateSignIn);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.touchAll();
    if (!form.isValid) {
      onInvalid();
      return;
    }
    void signIn(form.values);
  };

  const signInAsDemo = () => {
    const credentials = pickDemoCredentials();
    form.setValues(credentials);
    form.setTouched({});
    void signIn(credentials);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate aria-labelledby="auth-title">
      <div className="enter" style={step(0)}>
        <h1 id="auth-title">Welcome back</h1>
        <p className="muted">Sign in to pay and see your transactions.</p>
      </div>

      <div className="enter" style={step(1)}>
        <FormField id="signin-email" label="Email" error={form.errorFor('email')} required>
          {(aria) => (
            <input
              {...aria}
              ref={emailRef}
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={form.values.email}
              onChange={(event) => form.update('email', event.target.value)}
              onBlur={() => form.touch('email')}
            />
          )}
        </FormField>
      </div>

      <div className="enter" style={step(2)}>
        <FormField id="signin-password" label="Password" error={form.errorFor('password')} required>
          {(aria) => (
            <PasswordInput
              id="signin-password"
              aria={aria}
              autoComplete="current-password"
              placeholder="Your password"
              value={form.values.password}
              onChange={(value) => form.update('password', value)}
              onBlur={() => form.touch('password')}
            />
          )}
        </FormField>
      </div>

      <div className="auth-form__actions enter" style={step(3)}>
        <button type="submit" className="button button--primary button--pay" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner spinner--small" aria-hidden="true" /> Signing in…
            </>
          ) : (
            <>
              <LockIcon size={16} /> Sign in
            </>
          )}
        </button>
        <div className="divider">
          <span>or</span>
        </div>
        <button type="button" className="button button--outline-brand" onClick={signInAsDemo} disabled={isSubmitting}>
          Use demo account
        </button>
      </div>

      <p className="auth-form__switch enter" style={step(4)}>
        New to DScribePay?{' '}
        <button type="button" className="link-button" onClick={onSwitch}>
          Create an account
        </button>
      </p>
    </form>
  );
}
