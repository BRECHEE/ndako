import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarCheck,
  Heart,
  History,
  LayoutDashboard,
  LogOut,
  MapPinned,
  PlusCircle,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Logo } from '@/components/common/Logo';
import { ROLE_HOME, ROLE_LABELS } from '@/utils/labels';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { UserRole } from '@/types/user';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Correspondance exacte uniquement (page d'accueil de l'espace, création…). */
  exact?: boolean;
  /** Préfixes supplémentaires qui ne doivent PAS activer l'entrée. */
  excludePrefixes?: string[];
}

export const DASHBOARD_NAV: Record<UserRole, NavItem[]> = {
  user: [
    { to: '/account', label: 'Vue d’ensemble', icon: LayoutDashboard, exact: true },
    { to: '/account/favorites', label: 'Mes favoris', icon: Heart },
    { to: '/account/visits', label: 'Mes visites', icon: CalendarCheck },
    { to: '/account/profile', label: 'Mon profil', icon: UserRound },
  ],
  agent: [
    { to: '/agent', label: 'Vue d’ensemble', icon: LayoutDashboard, exact: true },
    {
      to: '/agent/properties',
      label: 'Mes annonces',
      icon: BriefcaseBusiness,
      excludePrefixes: ['/agent/properties/new'],
    },
    { to: '/agent/properties/new', label: 'Nouvelle annonce', icon: PlusCircle },
    { to: '/agent/visits', label: 'Demandes de visite', icon: CalendarCheck },
  ],
  admin: [
    { to: '/admin', label: 'Vue d’ensemble', icon: LayoutDashboard, exact: true },
    { to: '/admin/properties', label: 'Annonces', icon: BriefcaseBusiness },
    { to: '/admin/users', label: 'Utilisateurs & agents', icon: Users },
    { to: '/admin/neighborhoods', label: 'Quartiers', icon: MapPinned },
    { to: '/admin/activity', label: 'Journal d’activité', icon: History },
    { to: '/admin/settings', label: 'Paramètres', icon: Settings },
  ],
};

const SPACE_META: Record<UserRole, { label: string; icon: LucideIcon }> = {
  user: { label: 'Espace locataire', icon: UserRound },
  agent: { label: 'Espace agent', icon: BriefcaseBusiness },
  admin: { label: 'Espace administrateur', icon: ShieldCheck },
};

export function isDashboardNavActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.to;
  if (pathname === item.to) return true;
  if (!pathname.startsWith(`${item.to}/`)) return false;
  return !(item.excludePrefixes ?? []).some((prefix) => pathname.startsWith(prefix));
}

export function getDashboardSectionLabel(role: UserRole, pathname: string): string {
  const items = DASHBOARD_NAV[role];
  // On privilégie la correspondance la plus spécifique (ex. /agent/properties/new avant /agent/properties).
  const sorted = [...items].sort((a, b) => b.to.length - a.to.length);
  const match = sorted.find((item) => isDashboardNavActive(pathname, item));
  if (match) return match.label;
  if (pathname.endsWith('/edit')) return 'Modifier une annonce';
  return SPACE_META[role].label;
}

interface DashboardSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ open, onClose }: DashboardSidebarProps) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!user) return null;
  const navItems = DASHBOARD_NAV[user.role];
  const space = SPACE_META[user.role];
  const SpaceIcon = space.icon;

  const handleLogout = async () => {
    onClose();
    await logout();
    toast.info('Vous êtes déconnecté.', 'À bientôt sur Ndako.');
    navigate('/');
  };

  return (
    <>
      {/* Voile mobile */}
      <div
        className={cn(
          'fixed inset-0 z-[70] bg-primary-950/60 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[80] flex w-72 flex-col overflow-hidden bg-primary-950 text-white transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Navigation de l’espace personnel"
      >
        <div
          className="pointer-events-none absolute -left-16 top-24 size-64 rounded-full bg-secondary-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -right-16 size-64 rounded-full bg-accent-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between px-5 pb-2 pt-6">
          <Link to={ROLE_HOME[user.role]} className="rounded-xl" aria-label="Ndako — mon espace">
            <Logo variant="light" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full text-primary-100/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Fermer le menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative px-5 pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-400/25 bg-accent-400/10 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-accent-300">
            <SpaceIcon className="size-3.5" aria-hidden="true" />
            {space.label}
          </div>
        </div>

        <nav className="relative mt-5 flex-1 overflow-y-auto px-4 pb-4" aria-label="Menu de l’espace">
          <p className="px-3 pb-2 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-primary-100/40">
            Navigation
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active = isDashboardNavActive(pathname, item);
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-white/10 text-white'
                        : 'text-primary-100/65 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    {active && (
                      <span
                        className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-accent-400"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={cn('size-[1.15rem] shrink-0', active ? 'text-accent-300' : 'text-primary-100/50')}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 rounded-2xl border border-white/8 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold text-white">Besoin d’aide ?</p>
            <p className="mt-1 text-[0.76rem] leading-relaxed text-primary-100/60">
              {user.role === 'user' && 'Explorez les logements vérifiés et planifiez vos visites en quelques clics.'}
              {user.role === 'agent' && 'Chaque annonce est validée par un administrateur avant sa publication.'}
              {user.role === 'admin' && 'Validez les annonces, gérez les quartiers et suivez chaque décision.'}
            </p>
          </div>
        </nav>

        <div className="relative border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar
              firstName={user.first_name}
              lastName={user.last_name}
              size="sm"
              className="ring-2 ring-white/10"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.first_name} {user.last_name}
              </p>
              <p className="truncate text-[0.72rem] text-primary-100/50">{ROLE_LABELS[user.role]}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="grid size-9 shrink-0 place-items-center rounded-full text-primary-100/60 transition-colors hover:bg-red-500/15 hover:text-red-300"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="size-[1.05rem]" aria-hidden="true" />
            </button>
          </div>
          <Link
            to="/"
            className="mt-3 flex items-center gap-2 rounded-xl px-2 py-2 text-[0.78rem] font-medium text-primary-100/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour au site public
          </Link>
        </div>
      </aside>
    </>
  );
}
