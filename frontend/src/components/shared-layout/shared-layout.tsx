import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Loader } from '../loader/loader';
import Header from './header';
import Footer from './footer';

import css from './shared-layout.module.css';
import { useAppSelector } from '../../hooks/redux-hooks.ts';
import { selectAuthUser, selectIsLoggedIn } from '../../redux/auth/auth-selectors.ts';

export function SharedLayout() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const loggedUserInfo = useAppSelector(selectAuthUser);
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const handleOpenSignIn = () => '';
  const handleOpenSignUp = () => '';
  const handleOpenLogout = () => '';

  return (
    <div className={css.wrapper}>
      <Header
        variant={isHomePage ? 'dark' : 'light'}
        isAuthenticated={isLoggedIn}
        user={loggedUserInfo ?? undefined}
        onOpenSignIn={handleOpenSignIn}
        onOpenSignUp={handleOpenSignUp}
        onOpenLogout={handleOpenLogout}
      />

      <main>
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
