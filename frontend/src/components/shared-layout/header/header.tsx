import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import clsx from 'clsx';

import Logo from '../../logo';
import Nav from '../nav';
import UserBar from '../user-bar';
import AuthBar from '../auth-bar';
import css from './header.module.css';

interface UserData {
  id: string;
  name: string;
  avatar?: string;
}

interface HeaderProps {
  variant?: 'dark' | 'light';
  isAuthenticated: boolean;
  user?: UserData;
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
  onOpenLogout: () => void;
}

const Header = ({
  variant = 'light',
  isAuthenticated,
  user,
  onOpenSignIn,
  onOpenSignUp,
  onOpenLogout,
}: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <header className={clsx(css.header, css[variant])}>
      <nav className={clsx('container', css.headerNav)} aria-label="Primary navigation">
        <Logo variant={variant === 'dark' ? 'light' : 'dark'} />

        <div className={css.desktopNav}>
          <Nav variant={variant} />
        </div>

        <div className={css.rightGroup}>
          {isAuthenticated && user ? (
            <UserBar user={user} onOpenLogout={onOpenLogout} />
          ) : (
            <AuthBar onOpenSignIn={onOpenSignIn} onOpenSignUp={onOpenSignUp} />
          )}

          {isAuthenticated && (
            <button
              type="button"
              className={css.burgerBtn}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M3.5 7H24.5M3.5 14H24.5M3.5 21H24.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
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
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <path
                    d="M21 7L7 21M7 7L21 21"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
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
