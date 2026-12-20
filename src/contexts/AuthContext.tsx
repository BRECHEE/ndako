import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/api/authService';
import type { AuthSession, LoginCredentials, RegisterPayload, User } from '@/types/user';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  /** Met à jour l'utilisateur en mémoire après modification du profil. */
  setUser: (user: User | null) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Contexte d'authentification — SIMULATION DE DÉMONSTRATION.
 * La session est un simple identifiant stocké dans le localStorage du navigateur
 * (voir authService). Aucune sécurité réelle n'est fournie.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .me()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<User> => {
      const session: AuthSession = await authService.login(credentials);
      queryClient.clear();
      setUser(session.user);
      return session.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const session: AuthSession = await authService.register(payload);
      queryClient.clear();
      setUser(session.user);
      return session.user;
    },
    [queryClient],
  );

  const logout = useCallback(async (): Promise<void> => {
    await authService.logout();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
      setUser,
    }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
