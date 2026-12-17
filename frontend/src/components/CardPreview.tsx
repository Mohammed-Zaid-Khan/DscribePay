import type { CardType } from '../types/payment';
import { maskCardNumber } from '../utils/formatting';
import { CardTypeBadge } from './CardTypeBadge';

interface CardPreviewProps {
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cardType: CardType;
}

export function CardPreview({ cardNumber, cardholderName, expiry, cardType }: CardPreviewProps) {
  return (
    <div className={`card-preview card-preview--${cardType}`} role="group" aria-label="Card preview">
      <div className="card-preview__top">
        <span className="card-preview__chip" aria-hidden="true" />
        <CardTypeBadge type={cardType} />
      </div>
      <p className="card-preview__number">{maskCardNumber(cardNumber)}</p>
      <div className="card-preview__bottom">
        <div className="card-preview__holder">
          <span>Card holder</span>
          <strong>{cardholderName.trim() || 'YOUR NAME'}</strong>
        </div>
        <div>
          <span>Expires</span>
          <strong>{expiry || 'MM/YY'}</strong>
        </div>
      </div>
    </div>
  );
}
