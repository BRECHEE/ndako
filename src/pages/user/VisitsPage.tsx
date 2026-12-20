import { useState } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { VisitCard } from '@/components/visits/VisitCard';
import { useAuth } from '@/hooks/useAuth';
import { useVisits } from '@/hooks/useVisits';
import { isActiveVisitStatus } from '@/utils/labels';
import type { VisitDetails } from '@/types/visit';
import { cn } from '@/utils/cn';

type VisitTab = 'all' | 'upcoming' | 'completed' | 'cancelled';

const TABS: { key: VisitTab; label: string; icon: typeof CalendarDays }[] = [
  { key: 'all', label: 'Toutes', icon: CalendarDays },
  { key: 'upcoming', label: 'À venir', icon: CalendarCheck },
  { key: 'completed', label: 'Effectuées', icon: CheckCircle2 },
  { key: 'cancelled', label: 'Annulées', icon: CalendarX },
];

function matchesTab(visit: VisitDetails, tab: VisitTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'upcoming') return isActiveVisitStatus(visit.status);
  return visit.status === tab;
}

function sortVisits(visits: VisitDetails[]): VisitDetails[] {
  return [...visits].sort((a, b) => {
    const aActive = isActiveVisitStatus(a.status);
    const bActive = isActiveVisitStatus(b.status);
    if (aActive && bActive) {
      return `${a.preferred_date}${a.preferred_time}`.localeCompare(
        `${b.preferred_date}${b.preferred_time}`,
      );
    }
    if (aActive !== bActive) return aActive ? -1 : 1;
    return b.created_at.localeCompare(a.created_at);
  });
}

function VisitCardSkeleton() {
  return (
    <div className="rounded-2xl border border-primary-900/8 bg-white p-5">
      <div className="flex gap-4">
        <div className="skeleton hidden h-20 w-28 rounded-xl sm:block" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-5 w-24 rounded-full" />
          <div className="skeleton h-5 w-2/3 rounded-lg" />
          <div className="skeleton h-3.5 w-1/2 rounded-full" />
        </div>
      </div>
      <div className="skeleton mt-4 h-20 rounded-xl" />
      <div className="mt-4 flex gap-2">
        <div className="skeleton h-9 w-36 rounded-xl" />
      </div>
    </div>
  );
}

export function VisitsPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const visitsQuery = useVisits({ user_id: userId }, { enabled: Boolean(userId) });
  const [tab, setTab] = useState<VisitTab>('all');

  if (!user) return null;

  const allVisits = visitsQuery.data ?? [];
  const counts: Record<VisitTab, number> = {
    all: allVisits.length,
    upcoming: allVisits.filter((visit) => matchesTab(visit, 'upcoming')).length,
    completed: allVisits.filter((visit) => matchesTab(visit, 'completed')).length,
    cancelled: allVisits.filter((visit) => matchesTab(visit, 'cancelled')).length,
  };
  const filtered = sortVisits(allVisits.filter((visit) => matchesTab(visit, tab)));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Mes rendez-vous"
        title="Mes demandes de visite"
        description="Suivez l’état de chaque demande : en attente de confirmation, confirmée, reportée par l’agent, effectuée ou annulée. Vous pouvez annuler vous-même une demande encore active."
        actions={
          <ButtonLink to="/properties" leftIcon={<Search className="size-4" aria-hidden="true" />}>
            Demander une nouvelle visite
          </ButtonLink>
        }
      />

      {/* Onglets */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filtrer les visites">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-all',
                active
                  ? 'border-primary-800 bg-primary-800 text-white shadow-sm'
                  : 'border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25 hover:bg-white hover:text-primary-900',
              )}
            >
              <Icon className={cn('size-4', active ? 'text-accent-400' : 'text-ink/40')} aria-hidden="true" />
              {item.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold leading-none',
                  active ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-700',
                )}
              >
                {counts[item.key]}
              </span>
            </button>
          );
        })}
      </div>

      {visitsQuery.isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <VisitCardSkeleton key={index} />
          ))}
        </div>
      ) : visitsQuery.isError ? (
        <ErrorState
          title="Impossible de charger vos visites"
          message="Une erreur est survenue lors de la récupération de vos demandes."
          onRetry={() => void visitsQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={tab === 'upcoming' ? CalendarCheck : CalendarDays}
          title={
            tab === 'all'
              ? 'Aucune demande de visite pour le moment'
              : `Aucune visite dans « ${TABS.find((item) => item.key === tab)?.label ?? ''} »`
          }
          description={
            tab === 'all'
              ? 'Trouvez un logement qui vous plaît et proposez une date : l’agent en charge confirmera votre rendez-vous.'
              : 'Changez d’onglet pour consulter vos autres demandes ou planifiez une nouvelle visite.'
          }
          action={
            tab === 'all' ? (
              <ButtonLink to="/properties" leftIcon={<Search className="size-4" aria-hidden="true" />}>
                Explorer les logements
              </ButtonLink>
            ) : (
              <button
                type="button"
                onClick={() => setTab('all')}
                className="rounded-xl border border-primary-800/15 bg-white px-5 py-2.5 text-sm font-semibold text-primary-900 transition-colors hover:border-primary-800/30"
              >
                Voir toutes mes visites
              </button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((visit) => (
            <VisitCard key={visit.id} visit={visit} perspective="user" />
          ))}
        </div>
      )}

      <p className="rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/50">
        Les demandes de visite sont gratuites et sans engagement. Les coordonnées des propriétaires
        ne sont jamais communiquées : l’agent en charge du logement est votre interlocuteur unique.
      </p>
    </div>
  );
}
