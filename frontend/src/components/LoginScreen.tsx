import { useEffect, useState } from 'react';
import { useShake } from '../hooks/useShake';
import { useAuthStore } from '../store/authStore';
import type { AuthMode } from '../types/auth';
import { BrandLogo } from './BrandLogo';
import { ShieldIcon } from './icons';
import { LoginShowcase } from './LoginShowcase';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { ThemeToggle } from './ThemeToggle';

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: 'signin', label: 'Sign in' },
  { mode: 'signup', label: 'Create account' },
];

/** Sign in or create a demo account. Accounts live on this device; see services/mockAuth. */
export function LoginScreen() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const authError = useAuthStore((state) => state.error);
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const clearError = useAuthStore((state) => state.clearError);
  const [cardRef, shake] = useShake<HTMLDivElement>();

  // A rejected request shakes the card, like a wrong PIN.
  useEffect(() => {
    if (authError) shake();
  }, [authError, shake]);

  const switchTo = (next: AuthMode) => {
    if (next === mode || isSubmitting) return;
    clearError();
    setMode(next);
  };

  return (
    <div className="login">
      <div className="login__theme">
        <ThemeToggle />
      </div>

      <LoginShowcase />

      <main className="login__main">
        <div ref={cardRef} className="panel auth-card" data-mode={mode} aria-busy={isSubmitting}>
          <span className="login__mobile-logo" aria-hidden="true">
            <BrandLogo size={34} />
          </span>

          <div className="auth-tabs" role="tablist" aria-label="Account">
            {TABS.map((tab) => (
              <button
                key={tab.mode}
                type="button"
                role="tab"
                id={`tab-${tab.mode}`}
                aria-selected={mode === tab.mode}
                aria-controls="auth-panel"
                tabIndex={mode === tab.mode ? 0 : -1}
                className="auth-tabs__tab"
                onClick={() => switchTo(tab.mode)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                    const next = mode === 'signin' ? 'signup' : 'signin';
                    switchTo(next);
                    document.getElementById(`tab-${next}`)?.focus();
                  }
                }}
              >
                {tab.label}
              </button>
            ))}
            <span className="auth-tabs__pill" aria-hidden="true" />
          </div>

          {authError && (
            <p className="callout callout--failed auth-card__error" role="alert">
              {authError}
            </p>
          )}

          <div
            key={mode}
            id="auth-panel"
            role="tabpanel"
            aria-labelledby={`tab-${mode}`}
            className={`auth-panel auth-panel--${mode}`}
          >
            {mode === 'signin' ? (
              <SignInForm onInvalid={shake} onSwitch={() => switchTo('signup')} />
            ) : (
              <SignUpForm onInvalid={shake} onSwitch={() => switchTo('signin')} />
            )}
          </div>

          <p className="login__note">
            <ShieldIcon size={15} />
            Demo accounts are saved only in this browser. Passwords are stored as a salted hash,
            never as text, and are never sent anywhere.
          </p>
        </div>
      </main>
    </div>
  );
}
