import { useUserHistory } from '../hooks/useUserHistory';
import { usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import type { AppView } from '../types/ui';
import { CardIcon, ListIcon } from './icons';

const TABS: { view: AppView; label: string; Icon: typeof CardIcon }[] = [
  { view: 'checkout', label: 'Checkout', Icon: CardIcon },
  { view: 'history', label: 'Transactions', Icon: ListIcon },
];

/**
 * The Checkout / Transactions switch. "top" sits in the header on wider screens;
 * "bottom" is the phone tab bar. CSS shows only one of them at a time.
 */
export function MainNav({ variant }: { variant: 'top' | 'bottom' }) {
  const view = useUiStore((state) => state.view);
  const setView = useUiStore((state) => state.setView);
  const count = useUserHistory().length;
  const isProcessing = usePaymentStore((state) => state.status === 'processing');

  return (
    <nav className={variant === 'top' ? 'tabs' : 'tabs bottom-nav'} aria-label="Main">
      {TABS.map(({ view: target, label, Icon }) => (
        <button
          key={target}
          type="button"
          className="tabs__tab"
          aria-current={view === target ? 'page' : undefined}
          onClick={() => setView(target)}
        >
          <span className="tabs__icon">
            <Icon size={variant === 'top' ? 16 : 20} />
          </span>
          <span className="tabs__label">{label}</span>
          {target === 'checkout' && isProcessing && (
            <>
              <span className="tabs__dot" aria-hidden="true" />
              <span className="sr-only">(payment in progress)</span>
            </>
          )}
          {target === 'history' && count > 0 && (
            <span className="tabs__count">
              <span className="sr-only">(</span>
              {count}
              <span className="sr-only">)</span>
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
