import { useAuthStore } from '../store/authStore';
import { usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import type { Credentials, SignUpValues, User } from '../types/auth';

const firstName = (user: User) => user.name.split(' ')[0];

/** Starts the signed-in session: claims old history and greets the user. */
const welcome = (user: User, message: string) => {
  usePaymentStore.getState().claimUnowned(user.id);
  useUiStore.getState().startSession(true);
  useUiStore.getState().notify(message, 'success');
};

/** Sign-in, sign-up and sign-out, plus what the payment and UI stores must do around them. */
export const useAuthActions = () => {
  const signInWith = useAuthStore((state) => state.signIn);
  const signUpWith = useAuthStore((state) => state.signUp);
  const signOutUser = useAuthStore((state) => state.signOut);
  const isProcessing = usePaymentStore((state) => state.status === 'processing');

  const signIn = async (credentials: Credentials) => {
    const user = await signInWith(credentials);
    if (user) welcome(user, `Welcome back, ${firstName(user)}`);
    return Boolean(user);
  };

  const signUp = async (values: SignUpValues) => {
    const user = await signUpWith(values);
    if (user) welcome(user, `Account created. Welcome, ${firstName(user)}!`);
    return Boolean(user);
  };

  const signOut = () => {
    // Leaving mid-payment would hide its result, so it is not allowed.
    if (usePaymentStore.getState().status === 'processing') return;
    const payments = usePaymentStore.getState();
    payments.selectTransaction(null);
    payments.reset();
    useUiStore.getState().startSession(false);
    signOutUser();
    useUiStore.getState().notify('You have been signed out', 'info');
  };

  return { signIn, signUp, signOut, canSignOut: !isProcessing };
};
