import type { ReactNode } from 'react';

interface FieldAria {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  children: (aria: FieldAria) => ReactNode;
}

/** Visible label plus an error message linked to its input through aria-describedby. */
export function FormField({ id, label, error, children }: FormFieldProps) {
  const errorId = `${id}-error`;
  const aria: FieldAria = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(aria)}
      {error && (
        <p id={errorId} className="field-error" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
}
