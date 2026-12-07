import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Loader } from '../loader/loader';

export function SharedLayout() {
  return (
    <div>
      <header className="container" style={{ paddingBlock: '20px' }}>
        <nav aria-label="Primary navigation">
          <Link to="/" style={{ fontWeight: 800, fontSize: '24px' }}>
            foodies
          </Link>
        </nav>
      </header>
      <main>
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="container" style={{ paddingBlock: '32px' }}>
        <p>@2024, Foodies. All rights reserved</p>
      </footer>
    </div>
  );
}
