import { describe, expect, it } from 'vitest';
import { ACCOUNTS_STORAGE_KEY } from '../config';
import { createAuthService, DEMO_ACCOUNTS, pickDemoCredentials } from './mockAuth';

const memory = () => {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  };
};

const signUpValues = {
  name: ' asha rao ',
  email: 'Asha@Example.com ',
  password: 'Str0ng!pass',
  confirmPassword: 'Str0ng!pass',
};

describe('demo accounts', () => {
  it('creates an account, then signs in with it', async () => {
    const storage = memory();
    const auth = createAuthService(storage, 0);

    const created = await auth.signUp(signUpValues);
    expect(created).toMatchObject({ id: 'user:asha@example.com', name: 'Asha Rao', email: 'asha@example.com' });

    const signedIn = await auth.signIn({ email: 'ASHA@example.com', password: 'Str0ng!pass' });
    expect(signedIn.id).toBe(created.id);
  });

  it('never stores the password itself', async () => {
    const storage = memory();
    await createAuthService(storage, 0).signUp(signUpValues);
    const saved = storage.map.get(ACCOUNTS_STORAGE_KEY) ?? '';
    expect(saved).not.toContain('Str0ng!pass');
    expect(JSON.parse(saved)[0]).toHaveProperty('passwordHash');
  });

  it('rejects a wrong password, an unknown email and a duplicate sign-up', async () => {
    const auth = createAuthService(memory(), 0);
    await auth.signUp(signUpValues);

    await expect(auth.signIn({ email: 'asha@example.com', password: 'Wr0ng!pass' })).rejects.toThrow(
      'Email or password is incorrect.',
    );
    await expect(auth.signIn({ email: 'nobody@example.com', password: 'Str0ng!pass' })).rejects.toThrow(
      'Email or password is incorrect.',
    );
    await expect(auth.signUp(signUpValues)).rejects.toThrow('An account with this email already exists');
  });

  it('refuses a weak password even if the form is bypassed', async () => {
    const auth = createAuthService(memory(), 0);
    await expect(
      auth.signUp({ ...signUpValues, password: 'weakpass', confirmPassword: 'weakpass' }),
    ).rejects.toThrow('Check the highlighted fields');
  });

  it('creates a dummy account on first sign-in and keeps using the same one', async () => {
    const storage = memory();
    const auth = createAuthService(storage, 0);
    const first = pickDemoCredentials(storage, () => 0.5);
    await expect(auth.signIn(first)).resolves.toMatchObject({ name: DEMO_ACCOUNTS[2].name });
    expect(pickDemoCredentials(storage, () => 0)).toEqual(first);
  });
});
