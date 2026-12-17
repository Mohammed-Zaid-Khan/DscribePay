import type { CardType } from '../types/payment';

interface CardRule {
  type: Exclude<CardType, 'unknown'>;
  label: string;
  pattern: RegExp;
  length: number;
  cvvLength: number;
}

const CARD_RULES: CardRule[] = [
  { type: 'visa', label: 'Visa', pattern: /^4/, length: 16, cvvLength: 3 },
  {
    type: 'mastercard',
    label: 'Mastercard',
    // 51-55 and the newer 2221-2720 range
    pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/,
    length: 16,
    cvvLength: 3,
  },
  { type: 'amex', label: 'Amex', pattern: /^3[47]/, length: 15, cvvLength: 4 },
];

const findByType = (type: CardType) => CARD_RULES.find((rule) => rule.type === type);

export const detectCardType = (digits: string): CardType =>
  CARD_RULES.find((rule) => rule.pattern.test(digits))?.type ?? 'unknown';

export const getCardLabel = (type: CardType): string => findByType(type)?.label ?? 'Card';

export const getCardLength = (type: CardType): number => findByType(type)?.length ?? 16;

export const getCvvLength = (type: CardType): number => findByType(type)?.cvvLength ?? 3;
