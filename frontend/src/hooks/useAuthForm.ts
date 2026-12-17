import { useMemo, useState } from 'react';
import { useAuthStore } from '../store/authStore';

/**
 * Values, validation and "touched" state for a sign-in or sign-up form. Errors show once a
 * filled-in field is left, or the form is submitted; editing clears a server-side error.
 */
export const useAuthForm = <T extends object>(
  initial: T,
  validate: (values: T) => Partial<Record<keyof T, string>>,
) => {
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const errors = useMemo(() => validate(values), [validate, values]);
  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    isValid,
    /** The error to show for a field, once it has been touched. */
    errorFor: (name: keyof T) => (touched[name] ? errors[name] : undefined),
    isValidField: (name: keyof T) => Boolean(touched[name] || values[name]) && !errors[name],
    update: (name: keyof T, value: T[keyof T]) => {
      if (authError) clearError();
      setValues((current) => ({ ...current, [name]: value }));
    },
    /**
     * Called on blur. An empty field is left alone: the first one is focused automatically,
     * so clicking any tab or button would otherwise flag it before the user typed anything.
     */
    touch: (name: keyof T) => {
      if (values[name]) setTouched((current) => ({ ...current, [name]: true }));
    },
    touchAll: () =>
      setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])) as Record<keyof T, boolean>),
    setValues,
    setTouched,
  };
};
