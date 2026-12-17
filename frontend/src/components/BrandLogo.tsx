/**
 * The DScribePay mark: a slanted "D" card with written-record lines and a ledger edge.
 * Colour schemes follow the brand sheet:
 * - "light": for light grounds (amber D, white lines, soft amber edge)
 * - "tile": for the dark app-icon tile (amber D, ink lines)
 * - "amber": for #FF9F1C grounds (ink D, amber lines, white edge)
 */
type MarkTone = 'light' | 'tile' | 'amber';

const TONES: Record<MarkTone, { edge: string; body: string; lines: string }> = {
  light: { edge: '#FFBF69', body: '#FF9F1C', lines: '#FFFFFF' },
  tile: { edge: '#FFBF69', body: '#FF9F1C', lines: '#1F1F1F' },
  amber: { edge: '#FFFFFF', body: '#1F1F1F', lines: '#FF9F1C' },
};

export const BRAND_NAME = 'DScribePay';

export function BrandMark({ size = 32, tone = 'light' }: { size?: number; tone?: MarkTone }) {
  const colors = TONES[tone];
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="translate(32 32) skewX(-7) translate(-32 -32)">
        <rect x="7" y="10" width="8" height="44" rx="4" fill={colors.edge} />
        <path
          d="M18 10H36C48.1503 10 58 19.8497 58 32C58 44.1503 48.1503 54 36 54H18C16.3431 54 15 52.6569 15 51V13C15 11.3431 16.3431 10 18 10Z"
          fill={colors.body}
        />
        <rect className="brand-mark__line" x="23" y="19.5" width="18" height="5" rx="2.5" fill={colors.lines} />
        <rect className="brand-mark__line" x="26" y="29.5" width="21" height="5" rx="2.5" fill={colors.lines} />
        <rect className="brand-mark__line" x="23" y="39.5" width="14" height="5" rx="2.5" fill={colors.lines} />
      </g>
    </svg>
  );
}

/** The horizontal lockup: mark plus wordmark. */
export function BrandLogo({ size = 30, tone = 'light' }: { size?: number; tone?: MarkTone }) {
  return (
    <span className={`brand-logo brand-logo--${tone}`}>
      <BrandMark size={size} tone={tone} />
      <span className="brand-logo__word">{BRAND_NAME}</span>
    </span>
  );
}
