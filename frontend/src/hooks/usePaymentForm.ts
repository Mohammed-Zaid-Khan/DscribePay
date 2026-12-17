import { useMemo, useState } from 'react';
import type {
  Currency,
  FormErrors,
  PaymentFieldName,
  PaymentFormValues,
  TestCard,
} from '../types/payment';
import { detectCardType, getCardLength, getCvvLength } from '../utils/cardType';
import {
  formatAmountInput,
  formatCardNumber,
  formatCvv,
  formatExpiry,
  onlyDigits,
} from '../utils/formatting';
import { validateForm } from '../utils/validation';

const EMPTY_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

const FORMATTERS: Record<PaymentFieldName, (value: string) => string> = {
  cardholderName: (value) => value.slice(0, 60),
  cardNumber: formatCardNumber,
  expiry: formatExpiry,
  cvv: formatCvv,
  amount: formatAmountInput,
};

/** An expiry a few years ahead, so a filled-in test card is always valid. */
const futureExpiry = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${month}/${String((now.getFullYear() + 3) % 100).padStart(2, '0')}`;
};

/** `defaultName` (the signed-in user's name) prefills the cardholder name. */
export const usePaymentForm = (defaultName = '') => {
  const [values, setValues] = useState<PaymentFormValues>({
    ...EMPTY_VALUES,
    cardholderName: defaultName,
  });
  const [touched, setTouched] = useState<Partial<Record<PaymentFieldName, boolean>>>({});
  const [focused, setFocused] = useState<PaymentFieldName | null>(null);

  const errors = useMemo(() => validateForm(values), [values]);
  const cardType = detectCardType(onlyDigits(values.cardNumber));
  const cvvLength = getCvvLength(cardType);

  // A field is judged once the user leaves it, or as soon as it is completely typed.
  const isComplete: Partial<Record<PaymentFieldName, boolean>> = {
    cardNumber: onlyDigits(values.cardNumber).length === getCardLength(cardType),
    expiry: values.expiry.length === 5,
    cvv: values.cvv.length >= cvvLength,
  };

  const visibleErrors: FormErrors = {};
  for (const name of Object.keys(errors) as PaymentFieldName[]) {
    if (touched[name] || isComplete[name]) visibleErrors[name] = errors[name];
  }

  const fieldNames = Object.keys(FORMATTERS) as PaymentFieldName[];
  const validCount = fieldNames.filter((name) => !errors[name]).length;

  return {
    values,
    errors: visibleErrors,
    cardType,
    cvvLength,
    focused,
    isValid: Object.keys(errors).length === 0,
    /** Share of fields that are valid, from 0 to 1, for the progress bar. */
    progress: validCount / fieldNames.length,
    isFieldValid: (name: PaymentFieldName) => Boolean(values[name]) && !errors[name],
    setField: (name: PaymentFieldName, raw: string) =>
      setValues((current) => ({ ...current, [name]: FORMATTERS[name](raw) })),
    setCurrency: (currency: Currency) => setValues((current) => ({ ...current, currency })),
    setAmount: (major: number) => {
      setValues((current) => ({ ...current, amount: String(major) }));
      setTouched((current) => ({ ...current, amount: true }));
    },
    fillTestCard: (card: TestCard) =>
      setValues((current) => ({
        ...current,
        cardholderName: current.cardholderName || defaultName || 'Asha Rao',
        cardNumber: formatCardNumber(card.number),
        expiry: futureExpiry(),
        cvv: card.cvv,
      })),
    focus: (name: PaymentFieldName) => setFocused(name),
    touch: (name: PaymentFieldName) => {
      setFocused((current) => (current === name ? null : current));
      setTouched((current) => ({ ...current, [name]: true }));
    },
    reset: () => {
      setValues((current) => ({ ...EMPTY_VALUES, cardholderName: defaultName, currency: current.currency }));
      setTouched({});
      setFocused(null);
    },
  };
};

export type PaymentFormController = ReturnType<typeof usePaymentForm>;
