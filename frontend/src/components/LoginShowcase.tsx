import type { CSSProperties } from 'react';
import { useTilt } from '../hooks/useTilt';
import { BrandLogo, BrandMark } from './BrandLogo';
import { CheckIcon, ContactlessIcon, RetryIcon, ShieldIcon } from './icons';

const HIGHLIGHTS = [
  'Card details never leave your browser',
  'Safe retries with one transaction ID',
  'Your payment history, kept per account',
];

/** The animated brand panel beside the sign-in form. Decorative: the form says everything needed. */
export function LoginShowcase() {
  const tilt = useTilt<HTMLDivElement>(12);

  return (
    <section
      className="login__brand"
      aria-hidden="true"
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      <div className="blobs">
        <span />
        <span />
        <span />
      </div>
      <div className="particles">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={{ '--p': i } as CSSProperties} />
        ))}
      </div>

      <span className="login__logo">
        <BrandLogo size={40} tone="amber" />
      </span>

      <div className="login__center">
        <div className="showcase">
          <div ref={tilt.ref} className="showcase__card">
            <div className="showcase__row">
              <span className="card__chip" />
              <ContactlessIcon size={20} />
              <span className="showcase__brand">
                <BrandMark size={26} tone="tile" />
              </span>
            </div>
            <p className="showcase__number">4242 •••• •••• 4242</p>
            <div className="showcase__row showcase__row--bottom">
              <span>ASHA RAO</span>
              <span>12/29</span>
            </div>
          </div>
          <div className="bubble bubble--success">
            <span className="bubble__icon bubble__icon--pulse">
              <CheckIcon size={14} strokeWidth={3} />
            </span>
            <span>
              <strong>Payment successful</strong>
              <small>₹2,499.00 · just now</small>
            </span>
          </div>
          <div className="bubble bubble--retry">
            <span className="bubble__icon">
              <RetryIcon size={14} />
            </span>
            <span>
              <strong>Retry 2 of 3</strong>
              <small>Same transaction ID</small>
            </span>
          </div>
          <div className="bubble bubble--secure">
            <span className="bubble__icon">
              <ShieldIcon size={14} />
            </span>
            <strong>Encrypted</strong>
          </div>
        </div>

        <div className="login__copy">
          <p className="login__headline">
            <span>Checkout that keeps</span> <span>you informed at</span>{' '}
            <span>every step.</span>
          </p>
          <p className="rotator">
            Payments that are{' '}
            <span className="rotator__window">
              <span className="rotator__words">
                <span>secure.</span>
                <span>instant.</span>
                <span>transparent.</span>
                <span>secure.</span>
              </span>
            </span>
          </p>
          <ul className="login__highlights">
            {HIGHLIGHTS.map((text) => (
              <li key={text}>
                <span className="login__tick">
                  <CheckIcon size={13} strokeWidth={3.5} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="login__foot">Sandbox · no real money moves</p>
    </section>
  );
}
