import type { CardType } from '../types/payment';
import { getCardLabel } from '../utils/cardType';

interface CardTypeBadgeProps {
  type: CardType;
  /** "badge" sits in an input; "card" sits on the card preview. */
  variant?: 'badge' | 'card';
}

/** Simple, original brand marks drawn with shapes and text (not the official logos). */
export function CardTypeBadge({ type, variant = 'badge' }: CardTypeBadgeProps) {
  if (type === 'unknown') return null;
  const label = getCardLabel(type);

  return (
    <span className={`brand brand--${type} brand--${variant}`} role="img" aria-label={label}>
      {type === 'mastercard' ? (
        <svg viewBox="0 0 38 24" aria-hidden="true" focusable="false">
          <circle cx="14" cy="12" r="8" fill="#eb3b2f" />
          <circle cx="24" cy="12" r="8" fill="#f8a01b" fillOpacity="0.9" />
        </svg>
      ) : (
        <span aria-hidden="true">{type === 'visa' ? 'VISA' : 'AMEX'}</span>
      )}
    </span>
  );
}
