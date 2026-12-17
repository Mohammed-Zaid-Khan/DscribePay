/** The signed-in demo user. No password or token is ever kept here. */
export interface User {
  /** Derived from the email, so the same email finds its history again. */
  id: string;
  name: string;
  email: string;
  signedInAt: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface SignUpValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type CredentialErrors = Partial<Record<keyof Credentials, string>>;
export type SignUpErrors = Partial<Record<keyof SignUpValues, string>>;

/** An account saved on this device. The password itself is never stored, only a salted hash. */
export interface StoredAccount {
  name: string;
  email: string;
  /** Base64 random salt. */
  salt: string;
  /** Base64 PBKDF2-SHA-256 hash of the password with the salt. */
  passwordHash: string;
  createdAt: string;
}

export type AuthMode = 'signin' | 'signup';
