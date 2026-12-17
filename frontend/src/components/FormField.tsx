import type { ReactNode } from 'react';
import { CheckIcon } from './icons';

export interface FieldAria {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  'aria-required'?: boolean;
}

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  /** Extra guidance under the input, also linked through aria-describedby. */
  hint?: string;
  /** Shows a check mark once the value is valid. */
  valid?: boolean;
  /** Marks the field as mandatory: a red asterisk and aria-required. */
  required?: boolean;
  className?: string;
  children: (aria: FieldAria) => ReactNode;
}

/** Visible label plus an error message linked to its input through aria-describedby. */
export function FormField({ id, label, error, hint, valid, required, className, children }: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ');
  const aria: FieldAria = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy || undefined,
    ...(required ? { 'aria-required': true } : {}),
  };
  const state = error ? 'field--error' : valid ? 'field--valid' : '';

  return (
    <div className={`field ${state} ${className ?? ''}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="field__control">
        {children(aria)}
        {valid && !error && (
          <span className="field__check" aria-hidden="true">
            <CheckIcon size={14} strokeWidth={3} />
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="field-error" aria-live="polite">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
