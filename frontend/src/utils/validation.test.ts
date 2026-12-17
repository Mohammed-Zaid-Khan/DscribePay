import { describe, expect, it } from 'vitest';
import { detectCardType } from './cardType';
import { formatCardNumber, formatExpiry, toMinorUnits } from './formatting';
import { validateCardNumber, validateCvv, validateExpiry } from './validation';

describe('card handling', () => {
  it('detects the card type from the first digits', () => {
    expect(detectCardType('4')).toBe('visa');
    expect(detectCardType('55')).toBe('mastercard');
    expect(detectCardType('2221')).toBe('mastercard');
    expect(detectCardType('37')).toBe('amex');
    expect(detectCardType('9')).toBe('unknown');
  });

  it('formats in groups of four and caps the length', () => {
    expect(formatCardNumber('424242424242424299')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 8224 6310 005');
  });

  it('validates length and checksum', () => {
    expect(validateCardNumber('4242 4242 4242 4242')).toBeUndefined();
    expect(validateCardNumber('4242 4242 4242 4241')).toBe('Card number is not valid.');
    expect(validateCardNumber('4242')).toBe('Card number is incomplete.');
  });

  it('rejects past expiry dates but accepts the current month', () => {
    const now = new Date(2026, 11, 17);
    expect(validateExpiry('11/26', now)).toBe('This card has expired.');
    expect(validateExpiry('12/26', now)).toBeUndefined();
    expect(validateExpiry('13/27', now)).toBeDefined();
  });

  it('formats expiry input', () => {
    expect(formatExpiry('5')).toBe('05');
    expect(formatExpiry('1227')).toBe('12/27');
    expect(formatExpiry('12/2028')).toBe('12/28');
  });

  it('requires 4 CVV digits for Amex and 3 otherwise', () => {
    expect(validateCvv('123', '4242')).toBeUndefined();
    expect(validateCvv('123', '3782')).toBe('CVV must be 4 digits.');
    expect(validateCvv('1234', '3782')).toBeUndefined();
  });

  it('converts amounts to integer minor units', () => {
    expect(toMinorUnits('19.99')).toBe(1999);
  });
});
