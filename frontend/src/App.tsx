import { AppHeader } from './components/AppHeader';
import { CheckoutView } from './components/CheckoutView';
import { LoginScreen } from './components/LoginScreen';
import { MainNav } from './components/MainNav';
import { Toaster } from './components/Toaster';
import { TransactionDetails } from './components/TransactionDetails';
import { TransactionHistory } from './components/TransactionHistory';
import { useBeforeUnloadWarning } from './hooks/useBeforeUnloadWarning';
import { usePaymentForm } from './hooks/usePaymentForm';
import { usePaymentNotifications } from './hooks/usePaymentNotifications';
import { useStartup } from './hooks/useStartup';
import { useThemeEffect } from './hooks/useThemeEffect';
import { useAuthStore } from './store/authStore';
import { usePaymentStore } from './store/paymentStore';
import { useUiStore } from './store/uiStore';
import type { User } from './types/auth';

/** Everything behind sign-in. Keyed by user, so a new sign-in starts with a fresh form. */
function SignedInApp({ user }: { user: User }) {
  const status = usePaymentStore((state) => state.status);
  const view = useUiStore((state) => state.view);
  // The form state lives here so switching tabs or "Edit details" keeps what was typed.
  const form = usePaymentForm(user.name);
  // Focus moves to the new view's heading on a tab switch or sign-in, not on first load.
  const hasNavigated = useUiStore((state) => state.hasNavigated);

  usePaymentNotifications();
  useBeforeUnloadWarning(status === 'processing');

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AppHeader />
      <main id="main" className="layout">
        {view === 'checkout' ? (
          <CheckoutView form={form} focusHeading={hasNavigated} />
        ) : (
          <TransactionHistory />
        )}
      </main>
      <footer className="footer">
        <span>DScribePay sandbox · built with React, TypeScript and Zustand</span>
        <span>No real payments are processed.</span>
      </footer>
      <MainNav variant="bottom" />
      <TransactionDetails />
    </>
  );
}

export default function App() {
  const user = useAuthStore((state) => state.user);

  useStartup();
  useThemeEffect();

  return (
    <>
      {user ? <SignedInApp key={user.id} user={user} /> : <LoginScreen />}
      <Toaster />
    </>
  );
}
