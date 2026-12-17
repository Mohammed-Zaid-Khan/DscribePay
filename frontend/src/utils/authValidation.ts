import type { CredentialErrors, Credentials, SignUpErrors, SignUpValues } from '../types/auth';

export const MIN_PASSWORD_LENGTH = 8;
const MAX_NAME_LENGTH = 60;

export interface PasswordRule {
  id: 'length' | 'upper' | 'lower' | 'number' | 'special';
  /** Shown in the checklist. */
  label: string;
  /** Used in the error message: "Add an uppercase letter". */
  missing: string;
  test: (password: string) => boolean;
}

/** Every new password must pass all of these. */
export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: `At least ${MIN_PASSWORD_LENGTH} characters`,
    missing: `at least ${MIN_PASSWORD_LENGTH} characters`,
    test: (p) => p.length >= MIN_PASSWORD_LENGTH,
  },
  { id: 'upper', label: 'One uppercase letter (A–Z)', missing: 'an uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter (a–z)', missing: 'a lowercase letter', test: (p) => /[a-z]/.test(p) },
  { id: 'number', label: 'One number (0–9)', missing: 'a number', test: (p) => /\d/.test(p) },
  {
    id: 'special',
    label: 'One special character (!@#$…)',
    missing: 'a special character',
    test: (p) => /[^A-Za-z0-9\s]/.test(p),
  },
];

export const checkPasswordRules = (password: string) =>
  PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, met: rule.test(password) }));

export type StrengthLevel = 0 | 1 | 2 | 3 | 4;
const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;

/** 0–4, from how many rules pass. "Strong" means every rule is met, the only level accepted. */
export const passwordStrength = (password: string): { level: StrengthLevel; label: string } => {
  if (!password) return { level: 0, label: STRENGTH_LABELS[0] };
  const met = PASSWORD_RULES.filter((rule) => rule.test(password)).length; // 0–5
  const level = (met >= 5 ? 4 : Math.max(0, met - 1)) as StrengthLevel;
  return { level, label: STRENGTH_LABELS[level] };
};

export const validateName = (name: string): string | undefined => {
  const trimmed = name.trim();
  if (!trimmed) return 'Enter your full name.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  if (trimmed.length > MAX_NAME_LENGTH) return `Name must be at most ${MAX_NAME_LENGTH} characters.`;
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(trimmed)) {
    return 'Use letters, spaces, dots, apostrophes or hyphens only.';
  }
  return undefined;
};

export const validateEmail = (email: string): string | undefined => {
  const trimmed = email.trim();
  if (!trimmed) return 'Enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return 'Enter a valid email address.';
  return undefined;
};

/** For a new password: required, and every rule must pass. */
export const validateNewPassword = (password: string): string | undefined => {
  if (!password) return 'Create a password.';
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.missing);
  if (!missing.length) return undefined;
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0];
  return `Password needs ${list}.`;
};

export const validateConfirmPassword = (password: string, confirm: string): string | undefined => {
  if (!confirm) return 'Confirm your password.';
  if (confirm !== password) return 'Passwords do not match.';
  return undefined;
};

const compact = <T extends object>(errors: T): T =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as T;

/** Sign-in only checks that both fields are filled in; the account check decides the rest. */
export const validateSignIn = (values: Credentials): CredentialErrors =>
  compact({
    email: validateEmail(values.email),
    password: values.password ? undefined : 'Enter your password.',
  });

export const validateSignUp = (values: SignUpValues): SignUpErrors =>
  compact({
    name: validateName(values.name),
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
    confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
  });

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/** "  asha   rao " → "Asha Rao". */
export const tidyName = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');

/** "Asha Rao" → "AR". */
export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
