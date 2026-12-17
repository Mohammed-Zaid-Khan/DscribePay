import type { CardType } from '../types/payment';
import { getCardLabel } from '../utils/cardType';

export function CardTypeBadge({ type }: { type: CardType }) {
  if (type === 'unknown') return null;
  return <span className={`card-badge card-badge--${type}`}>{getCardLabel(type)}</span>;
}
