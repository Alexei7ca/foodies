import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../hooks/redux-hooks';
import { selectAuthUser, selectIsLoggedIn } from '../../redux/auth/auth-selectors';
import { Loader } from '../loader/loader';
import Header from './header';
import Footer from './footer';

import css from './shared-layout.module.css';

export function SharedLayout() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const user = useAppSelector(selectAuthUser);
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  return (
    <div className={css.wrapper}>
      <Header
        variant={isHomePage ? 'dark' : 'light'}
        isAuthenticated={isLoggedIn}
        user={user ?? undefined}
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
