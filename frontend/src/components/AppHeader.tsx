import { BrandLogo } from './BrandLogo';
import { MainNav } from './MainNav';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <a className="logo" href="/" aria-label="DScribePay home">
          <BrandLogo size={30} />
          <span className="logo__tag">Sandbox</span>
        </a>

        <MainNav variant="top" />

        <div className="app-header__end">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
