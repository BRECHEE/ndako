import { useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarX,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { VisitCard } from '@/components/visits/VisitCard';
import { useAuth } from '@/hooks/useAuth';
import { useVisits } from '@/hooks/useVisits';
import { isActiveVisitStatus } from '@/utils/labels';
import { cn } from '@/utils/cn';
import type { VisitDetails } from '@/types/visit';

type AgentTab = 'all' | 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled';

const TABS: { key: AgentTab; label: string; icon: typeof CalendarDays }[] = [
  { key: 'all', label: 'Toutes', icon: CalendarDays },
  { key: 'pending', label: 'À confirmer', icon: Clock },
  { key: 'confirmed', label: 'Confirmées', icon: CalendarCheck },
  { key: 'rescheduled', label: 'Reportées', icon: CalendarClock },
  { key: 'completed', label: 'Effectuées', icon: CheckCircle2 },
  { key: 'cancelled', label: 'Annulées', icon: CalendarX },
];

function matchesTab(visit: VisitDetails, tab: AgentTab): boolean {
  if (tab === 'all') return true;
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
    return `${b.preferred_date}${b.preferred_time}`.localeCompare(
      `${a.preferred_date}${a.preferred_time}`,
    );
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
        <div className="skeleton h-9 w-32 rounded-xl" />
        <div className="skeleton h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export function AgentVisitsPage() {
  const { user } = useAuth();
  const agentId = user?.id ?? '';
  const visitsQuery = useVisits({ agent_id: agentId }, { enabled: Boolean(agentId) });
  const [tab, setTab] = useState<AgentTab>('all');

  if (!user) return null;

  const allVisits = visitsQuery.data ?? [];
  const pending = allVisits.filter((visit) => visit.status === 'pending');
  const active = allVisits.filter((visit) => isActiveVisitStatus(visit.status));
  const completed = allVisits.filter((visit) => visit.status === 'completed');
  const rescheduled = allVisits.filter((visit) => visit.status === 'rescheduled');

  const counts = Object.fromEntries(
    TABS.map((item) => [item.key, allVisits.filter((visit) => matchesTab(visit, item.key)).length]),
  ) as Record<AgentTab, number>;

  const filtered = sortVisits(allVisits.filter((visit) => matchesTab(visit, tab)));
  const isLoading = visitsQuery.isLoading;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Espace agent · Rendez-vous"
        title="Demandes de visite"
        description="Confirmez, reportez, annulez ou clôturez les visites demandées sur vos annonces. Les coordonnées des locataires ne sont utilisées que pour organiser le rendez-vous."
      />

      {/* Indicateurs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="À confirmer"
          value={pending.length}
          icon={Clock}
          tone="amber"
          hint="Nouvelles demandes en attente de votre réponse"
        />
        <StatCard
          label="Visites actives"
          value={active.length}
          icon={CalendarClock}
          tone="accent"
          hint="En attente, confirmées ou reportées"
        />
        <StatCard
          label="À replanifier"
          value={rescheduled.length}
          icon={CalendarCheck}
          tone="sky"
          hint="Créneaux reportés à la demande de l’agent"
        />
        <StatCard
          label="Visites effectuées"
          value={completed.length}
          icon={CheckCircle2}
          tone="secondary"
          hint="Rendez-vous honorés et clôturés"
        />
      </div>

      {pending.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-4 py-3.5 text-[0.84rem] leading-relaxed text-amber-900">
          <Clock className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            <strong className="font-semibold">
              {pending.length} demande{pending.length > 1 ? 's' : ''} attend{pending.length > 1 ? 'ent' : ''} votre réponse.
            </strong>{' '}
            Confirmez le créneau proposé ou proposez une nouvelle date au locataire.
          </p>
        </div>
      )}

      {/* Onglets */}
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Filtrer les demandes de visite"
      >
        {TABS.map((item) => {
          const Icon = item.icon;
          const isActive = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(item.key)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[0.82rem] font-semibold transition-all',
                isActive
                  ? 'border-primary-800 bg-primary-800 text-white shadow-sm'
                  : 'border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25 hover:text-primary-900',
              )}
            >
              <Icon className={cn('size-4', isActive ? 'text-accent-400' : 'text-ink/40')} aria-hidden="true" />
              {item.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[0.66rem] font-bold leading-none',
                  isActive ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-700',
                )}
              >
                {counts[item.key]}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <VisitCardSkeleton key={index} />
          ))}
        </div>
      ) : visitsQuery.isError ? (
        <ErrorState
          title="Impossible de charger les visites"
          message="Une erreur est survenue lors de la récupération des demandes de visite."
          onRetry={() => void visitsQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={tab === 'pending' ? CheckCircle2 : CalendarDays}
          title={
            tab === 'all'
              ? 'Aucune demande de visite pour le moment'
              : tab === 'pending'
                ? 'Toutes vos demandes sont traitées'
                : `Aucune visite dans « ${TABS.find((item) => item.key === tab)?.label ?? ''} »`
          }
          description={
            tab === 'all'
              ? 'Lorsqu’un locataire demandera une visite sur l’une de vos annonces, elle apparaîtra ici.'
              : tab === 'pending'
                ? 'Vous n’avez aucune nouvelle demande en attente de confirmation.'
                : 'Changez d’onglet pour consulter vos autres rendez-vous.'
          }
          action={
            tab !== 'all' ? (
              <button
                type="button"
                onClick={() => setTab('all')}
                className="rounded-xl border border-primary-800/15 bg-white px-5 py-2.5 text-sm font-semibold text-primary-900 transition-colors hover:border-primary-800/30"
              >
                Voir toutes les visites
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((visit) => (
            <VisitCard key={visit.id} visit={visit} perspective="agent" />
          ))}
        </div>
      )}

      <p className="rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/50">
        Rappel : seules les visites confirmées puis effectuées sont comptabilisées comme réalisées.
        Chaque confirmation, report, annulation ou clôture est inscrite dans le journal d’activité.
      </p>
    </div>
  );
}
