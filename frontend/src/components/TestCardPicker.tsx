import { TEST_CARDS } from '../config';
import type { TestCard } from '../types/payment';
import { CardTypeBadge } from './CardTypeBadge';

/** One-tap test cards, so a demo does not need card numbers typed by hand. */
export function TestCardPicker({ onPick }: { onPick: (card: TestCard) => void }) {
  return (
    <div className="test-cards">
      <span className="test-cards__label" id="test-cards-label">
        Fill a test card
      </span>
      <div className="test-cards__list" role="group" aria-labelledby="test-cards-label">
        {TEST_CARDS.map((card) => (
          <button
            key={card.type}
            type="button"
            className="chip"
            onClick={() => onPick(card)}
            aria-label={`${card.label} •••• ${card.number.slice(-4)}, fill test card`}
          >
            <CardTypeBadge type={card.type} />
            <span aria-hidden="true">•••• {card.number.slice(-4)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
