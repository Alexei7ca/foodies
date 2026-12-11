import { lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthModals } from './components/auth-modals/auth-modals';
import { PrivateRoute } from './components/private-route/private-route';
import { SharedLayout } from './components/shared-layout/shared-layout';

const HomePage = lazy(() => import('./pages/home-page'));
const RecipePage = lazy(() => import('./pages/recipe-page'));
const AddRecipePage = lazy(() => import('./pages/add-recipe-page'));
const UserPage = lazy(() => import('./pages/user-page'));

const ROUTER_BASENAME = import.meta.env.VITE_BASE_PATH || '/';

export function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <Toaster position="top-right" />
      <AuthModals />
      <Routes>
        <Route path="/" element={<SharedLayout />}>
          <Route index element={<HomePage />} />
          <Route path="recipe/:id" element={<RecipePage />} />
          <Route
            path="recipe/add"
            element={
              <PrivateRoute>
                <AddRecipePage />
              </PrivateRoute>
            }
          />
          <Route
            path="user/:id"
            element={
              <PrivateRoute>
                <UserPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
