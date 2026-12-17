import { describe, expect, it } from 'vitest';
import {
  checkPasswordRules,
  initials,
  passwordStrength,
  tidyName,
  validateSignIn,
  validateSignUp,
} from './authValidation';

const valid = { name: 'Asha Rao', email: 'asha@example.com', password: 'Str0ng!pass', confirmPassword: 'Str0ng!pass' };

describe('sign-up validation', () => {
  it('accepts a complete form with a strong password', () => {
    expect(validateSignUp(valid)).toEqual({});
  });

  it('makes every field mandatory', () => {
    expect(validateSignUp({ name: '', email: '', password: '', confirmPassword: '' })).toEqual({
      name: 'Enter your full name.',
      email: 'Enter your email address.',
      password: 'Create a password.',
      confirmPassword: 'Confirm your password.',
    });
  });

  it('requires uppercase, lowercase, a number and a special character', () => {
    const errorFor = (password: string) =>
      validateSignUp({ ...valid, password, confirmPassword: password }).password;
    expect(errorFor('short')).toBe(
      'Password needs at least 8 characters, an uppercase letter, a number and a special character.',
    );
    expect(errorFor('alllowercase1!')).toBe('Password needs an uppercase letter.');
    expect(errorFor('ALLUPPER1!')).toBe('Password needs a lowercase letter.');
    expect(errorFor('NoNumbers!')).toBe('Password needs a number.');
    expect(errorFor('NoSpecial12')).toBe('Password needs a special character.');
    expect(errorFor('Pass word1')).toBe('Password needs a special character.'); // a space is not special
  });

  it('checks the confirmation and the name', () => {
    expect(validateSignUp({ ...valid, confirmPassword: 'Str0ng!pasS' }).confirmPassword).toBe(
      'Passwords do not match.',
    );
    expect(validateSignUp({ ...valid, name: 'A' }).name).toBe('Name must be at least 2 characters.');
    expect(validateSignUp({ ...valid, name: 'R2D2' }).name).toBe(
      'Use letters, spaces, dots, apostrophes or hyphens only.',
    );
  });
});

describe('password strength', () => {
  it('rates by how many rules pass, and only all five is strong', () => {
    expect(passwordStrength('').label).toBe('Too weak');
    expect(passwordStrength('abc').level).toBe(0);
    expect(passwordStrength('abcdefgh').level).toBe(1);
    expect(passwordStrength('Abcdefgh').level).toBe(2);
    expect(passwordStrength('Abcdefg1').level).toBe(3);
    expect(passwordStrength('Abcdef1!')).toEqual({ level: 4, label: 'Strong' });
    expect(checkPasswordRules('Ab1').filter((rule) => rule.met).map((rule) => rule.id)).toEqual([
      'upper',
      'lower',
      'number',
    ]);
  });
});

describe('sign-in validation and helpers', () => {
  it('only needs both fields filled in', () => {
    expect(validateSignIn({ email: 'asha@example.com', password: 'x' })).toEqual({});
    expect(validateSignIn({ email: 'asha@', password: '' })).toEqual({
      email: 'Enter a valid email address.',
      password: 'Enter your password.',
    });
  });

  it('tidies names and makes initials', () => {
    expect(tidyName('  asha   rao ')).toBe('Asha Rao');
    expect(initials('Asha Rao')).toBe('AR');
  });
});
