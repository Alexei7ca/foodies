import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import clsx from 'clsx';

import { useBodyScrollLock } from '../../../hooks/use-body-scroll-lock';
import Logo from '../../logo';
import Nav from '../nav';
import UserBar from '../user-bar';
import AuthBar from '../auth-bar';
import css from './header.module.css';
import { Icon } from '../../icon/icon.tsx';

export interface UserData {
  id: string;
  name: string;
  avatar?: string | null;
}

interface HeaderProps {
  variant?: 'dark' | 'light';
  isAuthenticated: boolean;
  user?: UserData | null;
}

const Header = ({ variant = 'light', isAuthenticated, user }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useBodyScrollLock(isMobileMenuOpen);

  return (
    <header className={clsx(css.header, css[variant])}>
      <nav className={clsx('container', css.headerNav)} aria-label="Primary navigation">
        <Logo variant={variant === 'dark' ? 'light' : 'dark'} />

        <div className={css.desktopNav}>
          <Nav variant={variant} />
        </div>

        <div className={css.rightGroup}>
          {isAuthenticated && user ? (
            <UserBar user={user} />
          ) : (
            <AuthBar />
          )}

          {isAuthenticated && (
            <button
              type="button"
              className={css.burgerBtn}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <Icon name="icon-burger" width={28} height={28} />
            </button>
          )}
        </div>
      </nav>

      {isAuthenticated && (
        <div
          className={clsx(css.mobileMenu, isMobileMenuOpen && css.isOpen)}
          aria-hidden={!isMobileMenuOpen}
        >
          <div className={clsx('container', css.mobileMenuInner)}>
            <div className={css.mobileMenuHeader}>
              <Logo variant="light" onClick={() => setIsMobileMenuOpen(false)} />

              <button
                type="button"
                className={css.closeBtn}
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <Icon name="icon-close" width={28} height={28} />
              </button>
            </div>

            <div className={css.mobileMenuBody}>
              <Nav variant="dark" isMobile onNavigate={() => setIsMobileMenuOpen(false)} />

              <div className={css.mobileImages} aria-hidden="true">
                <img
                  src="/images/dish-dessert.png"
                  alt="dish-dessert"
                  className={css.mobileImageSm}
                />

                <img
                  src="/images/beef-wellington.png"
                  alt="beef-wellington"
                  className={css.mobileImageLg}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
