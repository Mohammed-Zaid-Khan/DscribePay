import { useCaretPreservingChange } from '../hooks/useCaretPreservingChange';
import type { CardType } from '../types/payment';
import { CardTypeBadge } from './CardTypeBadge';
import { FormField } from './FormField';

interface CardInputProps {
  value: string;
  cardType: CardType;
  error?: string;
  onChange: (raw: string) => void;
  onBlur: () => void;
}

export function CardInput({ value, cardType, error, onChange, onBlur }: CardInputProps) {
  const handleChange = useCaretPreservingChange(value, onChange);

  return (
    <FormField id="cardNumber" label="Card number" error={error}>
      {(aria) => (
        <div className="input-with-badge">
          <input
            {...aria}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={value}
            onChange={handleChange}
            onBlur={onBlur}
          />
          <CardTypeBadge type={cardType} />
        </div>
      )}
    </FormField>
  );
}
