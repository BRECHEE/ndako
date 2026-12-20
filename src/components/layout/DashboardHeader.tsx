import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ExternalLink, Menu } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { getDashboardSectionLabel } from './DashboardSidebar';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/utils/labels';

interface DashboardHeaderProps {
  onOpenSidebar: () => void;
}

export function DashboardHeader({ onOpenSidebar }: DashboardHeaderProps) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;

  const section = getDashboardSectionLabel(user.role, pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-primary-900/8 bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary-900/10 text-primary-900 transition-colors hover:bg-primary-50 lg:hidden"
            aria-label="Ouvrir le menu de l’espace"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-ink/45 sm:inline">Espace {ROLE_LABELS[user.role].toLowerCase()}</span>
            <ChevronRight className="hidden size-4 text-ink/25 sm:inline" aria-hidden="true" />
            <span className="truncate font-display text-lg font-semibold text-primary-900">{section}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-accent-500/30 bg-accent-50 px-3 py-1.5 text-[0.7rem] font-semibold text-accent-800 md:inline-flex">
            <span className="size-1.5 rounded-full bg-accent-500" aria-hidden="true" />
            Mode démonstration
          </span>
          <Link
            to="/"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[0.8rem] font-semibold text-primary-900/70 transition-colors hover:bg-primary-50 hover:text-primary-900 sm:inline-flex"
          >
            Voir le site
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-2.5 border-l border-line pl-3">
            <Avatar firstName={user.first_name} lastName={user.last_name} size="sm" />
            <div className="hidden leading-tight md:block">
              <p className="text-[0.82rem] font-semibold text-primary-900">
                {user.first_name} {user.last_name}
              </p>
              <p className="text-[0.7rem] text-ink/50">{ROLE_LABELS[user.role]}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
