import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Loader } from '../loader/loader';
import Header from './header';
import Footer from './footer';

import css from './shared-layout.module.css';

export function SharedLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const user = {
    id: '1',
    name: 'Victoria',
    avatar: '',
  };

  const handleOpenSignIn = () => '';
  const handleOpenSignUp = () => '';
  const handleOpenLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <div className={css.wrapper}>
      <Header
        variant={isHomePage ? 'dark' : 'light'}
        isAuthenticated={isAuthenticated}
        user={user}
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
