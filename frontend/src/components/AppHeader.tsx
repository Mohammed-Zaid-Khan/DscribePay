import { useUserHistory } from '../hooks/useUserHistory';
import { usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import type { AppView } from '../types/ui';
import { BrandLogo } from './BrandLogo';
import { CardIcon, ListIcon } from './icons';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

const TABS: { view: AppView; label: string; Icon: typeof CardIcon }[] = [
  { view: 'checkout', label: 'Checkout', Icon: CardIcon },
  { view: 'history', label: 'Transactions', Icon: ListIcon },
];

export function AppHeader() {
  const view = useUiStore((state) => state.view);
  const setView = useUiStore((state) => state.setView);
  const count = useUserHistory().length;
  const isProcessing = usePaymentStore((state) => state.status === 'processing');

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <a className="logo" href="/" aria-label="DScribePay home">
          <BrandLogo size={30} />
          <span className="logo__tag">Sandbox</span>
        </a>

        <nav className="tabs" aria-label="Main">
          {TABS.map(({ view: target, label, Icon }) => (
            <button
              key={target}
              type="button"
              className="tabs__tab"
              aria-current={view === target ? 'page' : undefined}
              onClick={() => setView(target)}
            >
              <Icon size={16} />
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

        <div className="app-header__end">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
