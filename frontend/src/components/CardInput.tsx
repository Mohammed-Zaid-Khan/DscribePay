import { useCaretPreservingChange } from '../hooks/useCaretPreservingChange';
import type { CardType } from '../types/payment';
import { CardTypeBadge } from './CardTypeBadge';
import { FormField } from './FormField';
import { CardIcon } from './icons';

interface CardInputProps {
  value: string;
  cardType: CardType;
  error?: string;
  valid: boolean;
  onChange: (raw: string) => void;
  onFocus: () => void;
  onBlur: () => void;
}

export function CardInput({ value, cardType, error, valid, onChange, onFocus, onBlur }: CardInputProps) {
  const handleChange = useCaretPreservingChange(value, onChange);

  return (
    <FormField id="cardNumber" label="Card number" error={error} valid={valid}>
      {(aria) => (
        <div className="input-with-badge">
          <CardIcon size={18} className="input-icon" />
          <input
            {...aria}
            className="has-icon"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            value={value}
            onChange={handleChange}
            onFocus={onFocus}
            onBlur={onBlur}
          />
          <span className="input-badge">
            <CardTypeBadge type={cardType} />
          </span>
        </div>
      )}
    </FormField>
  );
}
