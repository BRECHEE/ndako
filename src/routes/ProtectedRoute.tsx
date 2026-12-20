import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullScreenLoader } from '@/components/common/Spinner';
import { useAuth } from '@/hooks/useAuth';

/**
 * Protège les espaces connectés : redirige vers /login en mémorisant la page
 * demandée (state.from) si aucun compte n'est connecté.
 * ⚠️ Démonstration : la session est simulée côté navigateur.
 */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullScreenLoader label="Vérification de votre session de démonstration…" />;
  }

  if (!user) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}
