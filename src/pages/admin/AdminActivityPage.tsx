import { useMemo, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  FilterX,
  History,
  MapPinned,
  Search,
  SearchX,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/PageHeader';
import { Select } from '@/components/common/Select';
import { ActivityList } from '@/components/dashboard/ActivityList';
import { StatCard } from '@/components/dashboard/StatCard';
import { useActivity } from '@/hooks/useActivity';
import { ROLE_LABELS } from '@/utils/labels';
import { cn } from '@/utils/cn';
import type { ActivityLog } from '@/types/common';
import type { UserRole } from '@/types/user';

type EntityFilter = 'all' | ActivityLog['entity_type'];
type RoleFilter = 'all' | UserRole;

const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'Tous les auteurs' },
  { value: 'admin', label: ROLE_LABELS.admin },
  { value: 'agent', label: ROLE_LABELS.agent },
  { value: 'user', label: ROLE_LABELS.user },
];

const ENTITY_TABS: { key: EntityFilter; label: string; icon: typeof History }[] = [
  { key: 'all', label: 'Tout le journal', icon: History },
  { key: 'property', label: 'Annonces', icon: Building2 },
  { key: 'visit', label: 'Visites', icon: CalendarCheck },
  { key: 'user', label: 'Comptes', icon: Users },
  { key: 'neighborhood', label: 'Quartiers', icon: MapPinned },
  { key: 'settings', label: 'Paramètres', icon: Settings },
];

const PAGE_SIZE = 15;

const ENTITY_LABELS: Record<ActivityLog['entity_type'], string> = {
  property: 'Annonce',
  visit: 'Visite',
  user: 'Compte',
  neighborhood: 'Quartier',
  settings: 'Paramètres',
};

export function AdminActivityPage() {
  const activityQuery = useActivity();
  const [entity, setEntity] = useState<EntityFilter>('all');
  const [role, setRole] = useState<RoleFilter>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const logs = useMemo(() => activityQuery.data ?? [], [activityQuery.data]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (entity !== 'all' && log.entity_type !== entity) return false;
      if (role !== 'all' && log.actor_role !== role) return false;
      if (!needle) return true;
      return [log.description, log.actor_name, log.entity_id, log.action]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [logs, entity, role, search]);

  const visibleLogs = filtered.slice(0, visibleCount);
  const hasActiveFilters = entity !== 'all' || role !== 'all' || search.trim() !== '';
  const now = Date.now();
  const last7Days = logs.filter(
    (log) => now - new Date(log.created_at).getTime() <= 7 * 24 * 60 * 60 * 1000,
  ).length;
  const propertyDecisions = logs.filter(
    (log) => log.action === 'property.approved' || log.action === 'property.rejected',
  ).length;
  const visitEvents = logs.filter((log) => log.entity_type === 'visit').length;

  const resetFilters = () => {
    setEntity('all');
    setRole('all');
    setSearch('');
    setVisibleCount(PAGE_SIZE);
  };

  const selectEntity = (key: EntityFilter) => {
    setEntity(key);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration · Traçabilité"
        title="Journal d’activité"
        description="Chaque décision et modification importante est horodatée avec son auteur : validations et rejets d’annonces, changements de disponibilité, gestion des visites, suspension de comptes, entretien du référentiel des quartiers et paramètres de la plateforme."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Entrées au journal"
          value={logs.length}
          icon={History}
          tone="primary"
          hint="Depuis la dernière réinitialisation de la démo"
        />
        <StatCard
          label="7 derniers jours"
          value={last7Days}
          icon={CalendarCheck}
          tone="secondary"
          hint="Activité récente de la plateforme"
        />
        <StatCard
          label="Décisions d’annonces"
          value={propertyDecisions}
          icon={ShieldCheck}
          tone="accent"
          hint="Approbations et rejets confondus"
        />
        <StatCard
          label="Mouvements de visites"
          value={visitEvents}
          icon={Users}
          tone="sky"
          hint="Demandes, confirmations, reports, annulations…"
        />
      </div>

      {/* Onglets par entité */}
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Filtrer le journal par entité"
      >
        {ENTITY_TABS.map((item) => {
          const Icon = item.icon;
          const active = entity === item.key;
          const count =
            item.key === 'all'
              ? logs.length
              : logs.filter((log) => log.entity_type === item.key).length;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectEntity(item.key)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[0.82rem] font-semibold transition-all',
                active
                  ? 'border-primary-800 bg-primary-800 text-white shadow-sm'
                  : 'border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25 hover:text-primary-900',
              )}
            >
              <Icon className={cn('size-4', active ? 'text-accent-400' : 'text-ink/40')} aria-hidden="true" />
              {item.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[0.66rem] font-bold leading-none',
                  active ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-700',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Recherche + auteur */}
      <div className="rounded-2xl border border-primary-900/8 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_auto]">
          <Input
            containerClassName="w-full"
            aria-label="Rechercher dans le journal"
            placeholder="Rechercher un auteur, une action, une description, un identifiant…"
            leftIcon={<Search className="size-4" aria-hidden="true" />}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />
          <Select
            containerClassName="w-full"
            aria-label="Filtrer par rôle de l’auteur"
            options={ROLE_OPTIONS}
            value={role}
            onChange={(event) => {
              setRole(event.target.value as RoleFilter);
              setVisibleCount(PAGE_SIZE);
            }}
          />
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={resetFilters}
              leftIcon={<FilterX className="size-4" aria-hidden="true" />}
              className="w-full md:w-auto"
            >
              Réinitialiser
            </Button>
          )}
        </div>
        <p className="mt-3 text-[0.82rem] text-ink/55">
          <span className="font-semibold text-primary-900">{filtered.length}</span> entrée
          {filtered.length > 1 ? 's' : ''} sur {logs.length}
          {hasActiveFilters && ' (filtres actifs)'}
        </p>
      </div>

      {/* Journal */}
      {activityQuery.isLoading ? (
        <div className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-start gap-3.5">
                <div className="skeleton size-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-11/12 rounded-full" />
                  <div className="skeleton h-3 w-40 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activityQuery.isError ? (
        <ErrorState
          title="Impossible de charger le journal"
          message="Une erreur est survenue lors de la récupération des traces d’activité."
          onRetry={() => void activityQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={hasActiveFilters ? SearchX : History}
          title={
            hasActiveFilters
              ? 'Aucune entrée ne correspond à ces critères'
              : 'Le journal est vide'
          }
          description={
            hasActiveFilters
              ? 'Élargissez votre recherche ou changez de filtre pour consulter les autres décisions.'
              : 'Les validations, rejets, changements de statut et autres décisions importantes apparaîtront ici automatiquement.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetFilters} leftIcon={<FilterX className="size-4" aria-hidden="true" />}>
                Réinitialiser les filtres
              </Button>
            ) : undefined
          }
        />
      ) : (
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-primary-900">
                {entity === 'all' ? 'Toutes les activités' : ENTITY_LABELS[entity]}
              </h2>
              <p className="mt-0.5 text-[0.82rem] text-ink/50">
                De la plus récente à la plus ancienne.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-[0.72rem] font-semibold text-primary-700">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Journal en lecture seule
            </span>
          </div>

          <ActivityList logs={visibleLogs} />

          {filtered.length > visibleLogs.length && (
            <div className="mt-6 flex flex-col items-center gap-2 border-t border-line pt-5">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Afficher plus d’entrées ({filtered.length - visibleLogs.length} restantes)
              </Button>
              <p className="text-[0.76rem] text-ink/45">
                {visibleLogs.length} entrée{visibleLogs.length > 1 ? 's' : ''} affichée
                {visibleLogs.length > 1 ? 's' : ''} sur {filtered.length}
              </p>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-3 rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-4 text-[0.8rem] leading-relaxed text-ink/55 sm:grid-cols-3">
        <p>
          <strong className="font-semibold text-primary-900">Qui ?</strong> Chaque entrée conserve
          l’auteur de l’action et son rôle (locataire, agent, administrateur).
        </p>
        <p>
          <strong className="font-semibold text-primary-900">Quoi ?</strong> L’action réalisée, son
          type d’entité et une description lisible en français.
        </p>
        <p>
          <strong className="font-semibold text-primary-900">Quand ?</strong> L’horodatage complet
          est disponible au survol de la date relative.
        </p>
      </div>
    </div>
  );
}
