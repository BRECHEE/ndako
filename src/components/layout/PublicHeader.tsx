import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button, ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { Logo } from '@/components/common/Logo';
import { ROLE_HOME, ROLE_LABELS } from '@/utils/labels';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/properties', label: 'Logements', end: false },
  { to: '/neighborhoods', label: 'Quartiers', end: false },
  { to: '/about', label: 'À propos', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { count: favoritesCount } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    toast.info('Vous êtes déconnecté.', 'À bientôt sur Ndako.');
    navigate('/');
  };

  const home = user ? ROLE_HOME[user.role] : '/login';

  return (
    <header className="sticky top-0 z-50 border-b border-primary-900/8 bg-white/88 backdrop-blur-xl">
      <Container size="wide" className="flex h-[4.5rem] items-center justify-between gap-4">
        <Link to="/" aria-label="Ndako — retour à l’accueil" className="shrink-0 rounded-xl">
          <Logo />
        </Link>

        {/* Navigation bureau */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-primary-900'
                    : 'text-ink/65 hover:bg-primary-50/70 hover:text-primary-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full bg-accent-500"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Actions bureau */}
        <div className="hidden items-center gap-2 lg:flex">
          {user?.role === 'user' && (
            <Link
              to="/account/favorites"
              className="relative grid size-10 place-items-center rounded-full text-primary-900/75 transition-colors hover:bg-primary-50 hover:text-primary-900"
              aria-label={`Mes favoris (${favoritesCount})`}
            >
              <Heart className="size-[1.15rem]" aria-hidden="true" />
              {favoritesCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-[1.1rem] place-items-center rounded-full bg-accent-500 px-1 text-[0.62rem] font-bold text-primary-950">
                  {favoritesCount}
                </span>
              )}
            </Link>
          )}

          {!user && (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm">
                Connexion
              </ButtonLink>
              <ButtonLink to="/register" variant="primary" size="sm">
                Créer un compte
              </ButtonLink>
            </>
          )}

          {user && (
            <>
              <Link
                to={home}
                className="flex items-center gap-2.5 rounded-full border border-primary-900/10 py-1.5 pl-2 pr-4 transition-colors hover:border-primary-900/25 hover:bg-primary-50/60"
              >
                <Avatar firstName={user.first_name} lastName={user.last_name} size="sm" />
                <span className="flex flex-col leading-tight">
                  <span className="text-[0.7rem] font-medium text-ink/55">
                    {ROLE_LABELS[user.role]}
                  </span>
                  <span className="text-[0.82rem] font-semibold text-primary-900">
                    {user.first_name}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="grid size-10 place-items-center rounded-full text-ink/50 transition-colors hover:bg-red-50 hover:text-red-600"
                aria-label="Se déconnecter"
                title="Se déconnecter"
              >
                <LogOut className="size-[1.1rem]" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          className="grid size-11 place-items-center rounded-xl border border-primary-900/10 text-primary-900 transition-colors hover:bg-primary-50 lg:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </Container>

      {/* Menu mobile */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] animate-fade-in overflow-y-auto border-b border-primary-900/10 bg-white shadow-float lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
            <nav className="flex flex-col" aria-label="Navigation mobile">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-4 py-3 text-[0.95rem] font-medium transition-colors',
                      isActive ? 'bg-primary-50 text-primary-900' : 'text-ink/70 hover:bg-primary-50/60',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="my-3 h-px bg-line" />

            {!user && (
              <div className="flex flex-col gap-2.5 px-1 pb-1">
                <ButtonLink to="/login" variant="outline" fullWidth leftIcon={<UserRound className="size-4" />}>
                  Connexion
                </ButtonLink>
                <ButtonLink to="/register" variant="primary" fullWidth>
                  Créer un compte
                </ButtonLink>
                <p className="pt-1 text-center text-[0.72rem] text-ink/50">
                  Comptes de démonstration — mot de passe : demo1234
                </p>
              </div>
            )}

            {user && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 rounded-2xl bg-primary-50/70 px-3.5 py-3">
                  <Avatar firstName={user.first_name} lastName={user.last_name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary-900">
                      {user.first_name} {user.last_name}
                    </p>
                    <p className="truncate text-xs text-ink/55">{ROLE_LABELS[user.role]} · {user.email}</p>
                  </div>
                </div>
                <ButtonLink to={home} variant="primary" fullWidth leftIcon={<LayoutDashboard className="size-4" />}>
                  {user.role === 'user' ? 'Mon espace' : user.role === 'agent' ? 'Espace agent' : 'Espace admin'}
                </ButtonLink>
                {user.role === 'user' && (
                  <div className="grid grid-cols-2 gap-2">
                    <ButtonLink to="/account/favorites" variant="outline" leftIcon={<Heart className="size-4" />}>
                      Favoris ({favoritesCount})
                    </ButtonLink>
                    <ButtonLink to="/account/visits" variant="outline" leftIcon={<CalendarCheck className="size-4" />}>
                      Visites
                    </ButtonLink>
                  </div>
                )}
                <Button variant="ghost" fullWidth onClick={() => void handleLogout()} leftIcon={<LogOut className="size-4" />}>
                  Se déconnecter
                </Button>
              </div>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
