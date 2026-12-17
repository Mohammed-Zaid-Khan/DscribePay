import type { CardType } from '../types/payment';
import { maskCardNumber } from '../utils/formatting';
import { CardTypeBadge } from './CardTypeBadge';
import { ContactlessIcon } from './icons';

interface CardPreviewProps {
  cardNumber: string;
  /** Shown instead of `cardNumber` once a payment has been sent (only the last 4 are known). */
  maskedNumber?: string;
  cardholderName: string;
  expiry: string;
  cvv: string;
  cvvLength: number;
  cardType: CardType;
  /** The CVV field has focus. */
  showBack: boolean;
}

/** CVV digits are never shown, only how many have been typed. */
const maskCvv = (cvv: string, length: number) => '•'.repeat(cvv.length).padEnd(length, '–');

export function CardPreview(props: CardPreviewProps) {
  const { cardNumber, maskedNumber, cardholderName, expiry, cvv, cvvLength, cardType, showBack } = props;
  // Amex prints its 4-digit code on the front, so that card never turns over.
  const isAmex = cardType === 'amex';
  const flipped = showBack && !isAmex;

  return (
    <div className="card-scene" role="group" aria-label="Card preview">
      <div className={`card ${flipped ? 'card--flipped' : ''} card--${cardType}`}>
        <div className="card__face card__front" aria-hidden={flipped}>
          <div className="card__row">
            <span className="card__chip" aria-hidden="true" />
            <ContactlessIcon size={22} className="card__contactless" />
            <span className="card__spacer" />
            <CardTypeBadge type={cardType} variant="card" />
          </div>
          {isAmex && (
            <p className={`card__amex-cvv ${showBack ? 'is-active' : ''}`}>
              {maskCvv(cvv, cvvLength)}
            </p>
          )}
          <p className="card__number">{maskedNumber ?? maskCardNumber(cardNumber)}</p>
          <div className="card__row card__row--bottom">
            <div className="card__holder">
              <span>Card holder</span>
              <strong>{cardholderName.trim() || 'YOUR NAME'}</strong>
            </div>
            <div className="card__expiry">
              <span>Valid thru</span>
              <strong>{expiry || 'MM/YY'}</strong>
            </div>
          </div>
        </div>

        <div className="card__face card__back" aria-hidden={!flipped}>
          <span className="card__stripe" />
          <div className="card__signature">
            <span className="card__signature-strip" />
            <span className="card__cvv">
              {maskCvv(cvv, cvvLength)}
            </span>
          </div>
          <p className="card__fineprint">
            The 3-digit security code is printed on the back of your card.
          </p>
        </div>
      </div>
    </div>
  );
}
