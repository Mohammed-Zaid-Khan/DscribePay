import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AUTH_STORAGE_KEY } from '../config';
import { AuthError, authService } from '../services/mockAuth';
import type { Credentials, SignUpValues, User } from '../types/auth';

interface AuthState {
  user: User | null;
  /** True while a sign-in or sign-up request is running. */
  isSubmitting: boolean;
  error: string | null;

  /** Each resolves to the user, or null when it failed (the reason is in `error`). */
  signIn: (credentials: Credentials) => Promise<User | null>;
  signUp: (values: SignUpValues) => Promise<User | null>;
  signOut: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      const run = async (request: () => Promise<User>, fallback: string) => {
        if (get().isSubmitting) return null; // ignores a double submit
        set({ isSubmitting: true, error: null });
        try {
          const user = await request();
          set({ user, isSubmitting: false });
          return user;
        } catch (error) {
          set({ isSubmitting: false, error: error instanceof AuthError ? error.message : fallback });
          return null;
        }
      };

      return {
        user: null,
        isSubmitting: false,
        error: null,

        signIn: (credentials) => run(() => authService.signIn(credentials), 'Sign-in failed. Please try again.'),
        signUp: (values) =>
          run(() => authService.signUp(values), 'Could not create the account. Please try again.'),
        signOut: () => set({ user: null, error: null }),
        clearError: () => set({ error: null }),
      };
    },
    {
      name: AUTH_STORAGE_KEY,
      version: 1,
      // Only who is signed in is kept: never a password.
      partialize: (state) => ({ user: state.user }),
      // Ends sessions of the old "Demo User" account, which has been replaced by named ones.
      merge: (persisted, current) => {
        const user = (persisted as { user?: User | null } | undefined)?.user ?? null;
        return { ...current, user: user?.email === 'demo.user@dscribepay.dev' ? null : user };
      },
    },
  ),
);
