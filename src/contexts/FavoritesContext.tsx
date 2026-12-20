import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { userService } from '@/services/api/userService';
import { useAuth } from '@/hooks/useAuth';

export interface FavoritesContextValue {
  favoriteIds: string[];
  count: number;
  isLoading: boolean;
  isFavorite: (propertyId: string) => boolean;
  toggleFavorite: (propertyId: string) => Promise<{ favorited: boolean }>;
  refresh: () => Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/**
 * Favoris rattachés au compte locataire connecté (stockés dans la base de démonstration).
 * Les visiteurs et les comptes agent / admin n'ont pas de favoris.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userId = user?.role === 'user' ? user.id : null;

  const refresh = useCallback(async () => {
    if (!userId) {
      setFavoriteIds([]);
      return;
    }
    setIsLoading(true);
    try {
      const ids = await userService.getFavoriteIds(userId);
      setFavoriteIds(ids);
    } catch {
      setFavoriteIds([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    if (!userId) {
      setFavoriteIds([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    userService
      .getFavoriteIds(userId)
      .then((ids) => {
        if (active) setFavoriteIds(ids);
      })
      .catch(() => {
        if (active) setFavoriteIds([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const toggleFavorite = useCallback(
    async (propertyId: string): Promise<{ favorited: boolean }> => {
      if (!userId) {
        throw new Error('Connectez-vous avec un compte locataire pour enregistrer des favoris.');
      }
      const result = await userService.toggleFavorite(userId, propertyId);
      setFavoriteIds((current) =>
        result.favorited
          ? current.includes(propertyId)
            ? current
            : [...current, propertyId]
          : current.filter((id) => id !== propertyId),
      );
      return result;
    },
    [userId],
  );

  const isFavorite = useCallback(
    (propertyId: string) => favoriteIds.includes(propertyId),
    [favoriteIds],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoriteIds,
      count: favoriteIds.length,
      isLoading,
      isFavorite,
      toggleFavorite,
      refresh,
    }),
    [favoriteIds, isLoading, isFavorite, toggleFavorite, refresh],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
