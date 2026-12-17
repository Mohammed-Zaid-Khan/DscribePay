import { useMemo, useState } from 'react';
import type { Currency, FormErrors, PaymentFieldName, PaymentFormValues } from '../types/payment';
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

export const usePaymentForm = () => {
  const [values, setValues] = useState<PaymentFormValues>(EMPTY_VALUES);
  const [touched, setTouched] = useState<Partial<Record<PaymentFieldName, boolean>>>({});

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

  return {
    values,
    errors: visibleErrors,
    cardType,
    cvvLength,
    isValid: Object.keys(errors).length === 0,
    setField: (name: PaymentFieldName, raw: string) =>
      setValues((current) => ({ ...current, [name]: FORMATTERS[name](raw) })),
    setCurrency: (currency: Currency) => setValues((current) => ({ ...current, currency })),
    touch: (name: PaymentFieldName) => setTouched((current) => ({ ...current, [name]: true })),
    reset: () => {
      setValues((current) => ({ ...EMPTY_VALUES, currency: current.currency }));
      setTouched({});
    },
  };
};

export type PaymentFormController = ReturnType<typeof usePaymentForm>;
