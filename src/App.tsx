import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { AppRoutes } from '@/routes/AppRoutes';

/**
 * Client TanStack Query : les données de démonstration vivent dans le
 * localStorage (via la couche services/mock) ; les mutations invalident les
 * requêtes concernées. En production, la même configuration interrogera l'API Laravel.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <ScrollToTop />
              <AppRoutes />
            </BrowserRouter>
          </FavoritesProvider>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
