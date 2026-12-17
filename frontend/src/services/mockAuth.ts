import { ACCOUNTS_STORAGE_KEY } from '../config';
import type { Credentials, SignUpValues, StoredAccount, User } from '../types/auth';
import { normaliseEmail, tidyName, validateSignIn, validateSignUp } from '../utils/authValidation';

const AUTH_DELAY_MS = 800;
const HASH_ITERATIONS = 100_000;

/** Dummy people for the "Use demo account" button; an account is created on first use. */
export const DEMO_ACCOUNTS = ['Aarav Sharma', 'Priya Nair', 'Rohan Mehta', 'Ananya Iyer', 'Kabir Khan'].map(
  (name) => ({
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@dscribepay.dev`,
    password: 'Demo@2026',
  }),
);

/**
 * Picks a dummy person at random the first time, then keeps returning the same one on this
 * device, so their transaction history is still there at the next sign-in.
 */
export const pickDemoCredentials = (
  storage: Pick<Storage, 'getItem'> = localStorage,
  random: () => number = Math.random,
): Credentials => {
  const saved = storage.getItem(ACCOUNTS_STORAGE_KEY) ?? '';
  const { email, password } =
    DEMO_ACCOUNTS.find((account) => saved.includes(`"${account.email}"`)) ??
    DEMO_ACCOUNTS[Math.floor(random() * DEMO_ACCOUNTS.length)];
  return { email, password };
};

export class AuthError extends Error {
  override name = 'AuthError';
}

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

const toBase64 = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** PBKDF2-SHA-256, so a stored account never holds the password itself. */
const hashPassword = async (password: string, salt: Uint8Array): Promise<string> => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations: HASH_ITERATIONS },
    key,
    256,
  );
  return toBase64(bits);
};

/** Compares in constant time, so the check does not reveal how much of a hash matched. */
const sameHash = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

const toUser = (account: StoredAccount): User => ({
  id: `user:${account.email}`,
  name: account.name,
  email: account.email,
  signedInAt: new Date().toISOString(),
});

/**
 * Demo accounts kept on this device. A real gateway does all of this on its server; here it
 * shows the flow (sign-up, duplicate emails, wrong passwords) without a backend.
 */
export const createAuthService = (storage: KeyValueStorage, delayMs = AUTH_DELAY_MS) => {
  const readAccounts = (): StoredAccount[] => {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(ACCOUNTS_STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
    } catch {
      return [];
    }
  };
  const findAccount = (email: string) => readAccounts().find((account) => account.email === email);

  const createAccount = async (name: string, email: string, password: string) => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const account: StoredAccount = {
      name,
      email,
      salt: toBase64(salt),
      passwordHash: await hashPassword(password, salt),
      createdAt: new Date().toISOString(),
    };
    storage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify([...readAccounts(), account]));
    return account;
  };

  const guard = async () => {
    await wait(delayMs);
    if (isOffline()) throw new AuthError('You are offline. Connect to the internet and try again.');
  };

  return {
    async signUp(values: SignUpValues): Promise<User> {
      await guard();
      if (Object.keys(validateSignUp(values)).length) {
        throw new AuthError('Check the highlighted fields, then try again.');
      }
      const email = normaliseEmail(values.email);
      if (findAccount(email)) {
        throw new AuthError('An account with this email already exists. Sign in instead.');
      }
      return toUser(await createAccount(tidyName(values.name), email, values.password));
    },

    async signIn(credentials: Credentials): Promise<User> {
      await guard();
      if (Object.keys(validateSignIn(credentials)).length) {
        throw new AuthError('Enter your email and password.');
      }
      const email = normaliseEmail(credentials.email);
      let account = findAccount(email);
      const demo = DEMO_ACCOUNTS.find((item) => item.email === email);
      if (!account && demo && credentials.password === demo.password) {
        account = await createAccount(demo.name, email, demo.password);
      }
      // One message for both cases, so the form does not reveal which emails have accounts.
      const failed = new AuthError('Email or password is incorrect.');
      if (!account) {
        await hashPassword(credentials.password, new Uint8Array(16)); // same time as a real check
        throw failed;
      }
      const hash = await hashPassword(credentials.password, fromBase64(account.salt));
      if (!sameHash(hash, account.passwordHash)) throw failed;
      return toUser(account);
    },
  };
};

const memoryStorage = (): KeyValueStorage => {
  const map = new Map<string, string>();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => void map.set(key, value) };
};

export const authService = createAuthService(
  typeof localStorage === 'undefined' ? memoryStorage() : localStorage,
);
