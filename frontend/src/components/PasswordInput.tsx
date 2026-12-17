import { useState, type KeyboardEvent, type Ref } from 'react';
import type { FieldAria } from './FormField';
import { EyeIcon, EyeOffIcon } from './icons';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  inputRef?: Ref<HTMLInputElement>;
  /** aria-invalid, aria-describedby and aria-required from FormField. */
  aria: Omit<FieldAria, 'id'> & { id?: string };
}

/** A password box with show/hide and a Caps Lock warning. */
export function PasswordInput({
  id,
  value,
  onChange,
  onBlur,
  autoComplete,
  placeholder,
  inputRef,
  aria,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(event.getModifierState('CapsLock'));

  return (
    <div className="password">
      <input
        {...aria}
        id={id}
        ref={inputRef}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={readCapsLock}
        onKeyUp={readCapsLock}
        onBlur={() => {
          setCapsLock(false);
          onBlur?.();
        }}
      />
      <button
        type="button"
        className="password__toggle"
        aria-pressed={visible}
        aria-controls={id}
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((shown) => !shown)}
      >
        <span key={String(visible)} className="password__icon">
          {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
        </span>
      </button>
      {capsLock && (
        <p className="caps-warning" role="status">
          Caps Lock is on
        </p>
      )}
    </div>
  );
}
