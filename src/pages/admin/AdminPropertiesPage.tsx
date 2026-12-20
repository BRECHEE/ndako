import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  Clock,
  Eye,
  FilterX,
  MapPin,
  Search,
  SearchX,
  Settings2,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/PageHeader';
import { Select } from '@/components/common/Select';
import { PropertyImage } from '@/components/property/PropertyImage';
import { PropertyManageModal } from '@/components/property/PropertyManageModal';
import { PropertyReviewModal } from '@/components/property/PropertyReviewModal';
import {
  ManagementStatusBadge,
  VerificationBadge,
} from '@/components/property/PropertyStatusBadge';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useManagedProperties } from '@/hooks/useProperties';
import { useUsers } from '@/hooks/useUsers';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateShort, formatRelativeTime } from '@/utils/formatDate';
import {
  MANAGEMENT_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  VERIFICATION_LABELS,
} from '@/utils/labels';
import { matchesStatusGroup } from '@/utils/propertyStatus';
import {
  MANAGEMENT_STATUS_GROUPS,
  VERIFICATION_STATUSES,
  type ManagementStatusGroup,
  type Property,
  type VerificationStatus,
} from '@/types/property';
import { cn } from '@/utils/cn';

function isStatusGroup(value: string | null): value is ManagementStatusGroup {
  return value !== null && (MANAGEMENT_STATUS_GROUPS as string[]).includes(value);
}

function countForStatus(listings: Property[], group: ManagementStatusGroup): number {
  if (group === 'all') return listings.length;
  return listings.filter((item) => matchesStatusGroup(item, group)).length;
}

const VERIFICATION_OPTIONS = [
  { value: 'all', label: 'Toutes les vérifications' },
  ...VERIFICATION_STATUSES.map((status) => ({
    value: status,
    label: VERIFICATION_LABELS[status],
  })),
];

export function AdminPropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('statut');
  const status: ManagementStatusGroup = isStatusGroup(rawStatus) ? rawStatus : 'all';

  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState<VerificationStatus | 'all'>('all');
  const [neighborhoodId, setNeighborhoodId] = useState('all');
  const [agentId, setAgentId] = useState('all');
  const [manageProperty, setManageProperty] = useState<Property | null>(null);
  const [reviewProperty, setReviewProperty] = useState<Property | null>(null);

  const propertiesQuery = useManagedProperties({ sort: 'updated' });
  const neighborhoodsQuery = useNeighborhoods();
  const agentsQuery = useUsers({ role: 'agent' });

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const agents = agentsQuery.data ?? [];

  const neighborhoodName = (id: string) =>
    neighborhoods.find((item) => item.id === id)?.name ?? 'Brazzaville';
  const agentName = (id: string) => {
    const agent = agents.find((item) => item.id === id);
    return agent ? `${agent.first_name} ${agent.last_name}` : 'Agent inconnu';
  };

  const allListings = useMemo(() => propertiesQuery.data ?? [], [propertiesQuery.data]);

  const pendingQueue = useMemo(
    () =>
      allListings
        .filter(
          (item) =>
            item.availability_status === 'pending' && item.verification_status === 'pending',
        )
        .sort((a, b) => a.updated_at.localeCompare(b.updated_at)),
    [allListings],
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return allListings.filter((item) => {
      if (status !== 'all' && !matchesStatusGroup(item, status)) return false;
      if (verification !== 'all' && item.verification_status !== verification) return false;
      if (neighborhoodId !== 'all' && item.neighborhood_id !== neighborhoodId) return false;
      if (agentId !== 'all' && item.agent_id !== agentId) return false;
      if (!needle) return true;
      return [
        item.title,
        item.reference,
        item.description,
        neighborhoodName(item.neighborhood_id),
        agentName(item.agent_id),
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allListings, status, verification, neighborhoodId, agentId, search, neighborhoods, agents]);

  const hasActiveFilters =
    status !== 'all' || verification !== 'all' || neighborhoodId !== 'all' || agentId !== 'all' || search.trim() !== '';

  const setStatus = (group: ManagementStatusGroup) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (group === 'all') next.delete('statut');
        else next.set('statut', group);
        return next;
      },
      { replace: true },
    );
  };

  const resetFilters = () => {
    setSearch('');
    setVerification('all');
    setNeighborhoodId('all');
    setAgentId('all');
    setStatus('all');
  };

  const neighborhoodOptions = [
    { value: 'all', label: 'Tous les quartiers' },
    ...neighborhoods.map((item) => ({ value: item.id, label: `${item.name} · ${item.commune}` })),
  ];

  const agentOptions = [
    { value: 'all', label: 'Tous les agents' },
    ...agents.map((item) => ({
      value: item.id,
      label: `${item.first_name} ${item.last_name}${item.agency_name ? ` · ${item.agency_name}` : ''}`,
    })),
  ];

  const visibleTabs = MANAGEMENT_STATUS_GROUPS.filter(
    (group) => group === 'all' || group === status || countForStatus(allListings, group) > 0,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration · Annonces"
        title="Gestion des annonces"
        description="Examinez les annonces soumises par les agents, approuvez-les ou rejetez-les avec un motif, et supervisez la disponibilité de l’ensemble du parc. Un agent ne peut jamais valider ses propres annonces."
        actions={
          pendingQueue.length > 0 ? (
            <span className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900">
              <Clock className="size-4" aria-hidden="true" />
              {pendingQueue.length} en attente de validation
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-2.5 text-sm font-semibold text-secondary-800">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Aucune annonce en attente
            </span>
          )
        }
      />

      {/* File d'attente prioritaire */}
      {pendingQueue.length > 0 && status === 'all' && verification === 'all' && !search.trim() && (
        <section className="rounded-3xl border border-accent-200/70 bg-gradient-to-br from-accent-50/80 to-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                <ClipboardCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-primary-900">
                  À examiner en priorité
                </h2>
                <p className="mt-1 text-sm text-ink/55">
                  Ces annonces ont été soumises par des agents et attendent votre décision.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-primary-800 px-3 py-1 text-[0.72rem] font-bold text-white">
              {pendingQueue.length} en attente
            </span>
          </div>

          <ul className="mt-5 grid gap-3 lg:grid-cols-2">
            {pendingQueue.map((property) => (
              <li
                key={property.id}
                className="flex flex-col gap-3 rounded-2xl border border-primary-900/8 bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-primary-50 sm:h-20 sm:w-28">
                  <PropertyImage src={property.photos[0]?.url} alt={property.title} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="warning" dot>
                      En attente
                    </Badge>
                    <span className="text-[0.7rem] text-ink/40">{property.reference}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-primary-900">
                    {property.title}
                  </p>
                  <p className="mt-0.5 text-[0.76rem] text-ink/50">
                    {neighborhoodName(property.neighborhood_id)} · {agentName(property.agent_id)} ·
                    soumise {formatRelativeTime(property.updated_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewProperty(property)}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary-800 px-4 text-[0.82rem] font-semibold text-white transition-colors hover:bg-primary-700"
                >
                  <Eye className="size-4" aria-hidden="true" />
                  Examiner
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Onglets de statut */}
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Filtrer les annonces par statut"
      >
        {visibleTabs.map((group) => {
          const active = status === group;
          return (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(group)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[0.82rem] font-semibold transition-all',
                active
                  ? 'border-primary-800 bg-primary-800 text-white shadow-sm'
                  : 'border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25 hover:text-primary-900',
              )}
            >
              {MANAGEMENT_STATUS_LABELS[group]}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[0.66rem] font-bold leading-none',
                  active ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-700',
                )}
              >
                {countForStatus(allListings, group)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtres */}
      <div className="rounded-2xl border border-primary-900/8 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))_auto]">
          <Input
            containerClassName="w-full"
            aria-label="Rechercher une annonce"
            placeholder="Titre, référence, quartier, agent…"
            leftIcon={<Search className="size-4" aria-hidden="true" />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            containerClassName="w-full"
            aria-label="Filtrer par vérification"
            options={VERIFICATION_OPTIONS}
            value={verification}
            onChange={(event) => setVerification(event.target.value as VerificationStatus | 'all')}
          />
          <Select
            containerClassName="w-full"
            aria-label="Filtrer par quartier"
            options={neighborhoodOptions}
            value={neighborhoodId}
            onChange={(event) => setNeighborhoodId(event.target.value)}
          />
          <Select
            containerClassName="w-full"
            aria-label="Filtrer par agent"
            options={agentOptions}
            value={agentId}
            onChange={(event) => setAgentId(event.target.value)}
          />
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={resetFilters}
              leftIcon={<FilterX className="size-4" aria-hidden="true" />}
              className="w-full xl:w-auto"
            >
              Réinitialiser
            </Button>
          )}
        </div>
        <p className="mt-3 text-[0.82rem] text-ink/55">
          <span className="font-semibold text-primary-900">{filtered.length}</span> annonce
          {filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''} sur{' '}
          {allListings.length}
          {hasActiveFilters && ' (filtres actifs)'}
        </p>
      </div>

      {/* Liste */}
      {propertiesQuery.isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-3xl border border-primary-900/8 bg-white p-4">
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="skeleton h-40 w-full rounded-2xl lg:h-32 lg:w-48" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="skeleton h-5 w-44 rounded-full" />
                  <div className="skeleton h-6 w-3/4 rounded-lg" />
                  <div className="skeleton h-4 w-1/2 rounded-full" />
                  <div className="skeleton h-9 w-56 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : propertiesQuery.isError ? (
        <ErrorState
          title="Impossible de charger les annonces"
          message="Une erreur est survenue lors de la récupération des annonces de la plateforme."
          onRetry={() => void propertiesQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={search.trim() ? SearchX : Building2}
          title={
            hasActiveFilters
              ? 'Aucune annonce ne correspond à ces critères'
              : 'Aucune annonce sur la plateforme'
          }
          description={
            hasActiveFilters
              ? 'Modifiez ou réinitialisez les filtres pour élargir votre recherche.'
              : 'Les annonces créées par les agents partenaires apparaîtront ici.'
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
        <div className="flex flex-col gap-4">
          {filtered.map((property) => {
            const isPending =
              property.availability_status === 'pending' && property.verification_status === 'pending';
            const isPublic =
              property.availability_status === 'available' && property.verification_status === 'approved';
            const isRejected = property.verification_status === 'rejected';

            return (
              <article
                key={property.id}
                className="rounded-3xl border border-primary-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(18,60,50,0.04),0_12px_30px_-26px_rgba(18,60,50,0.22)] sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-primary-50 lg:h-36 lg:w-56">
                    <PropertyImage src={property.photos[0]?.url} alt={property.title} />
                    <span className="absolute bottom-2 left-2 rounded-full bg-primary-950/65 px-2.5 py-1 text-[0.66rem] font-semibold text-white backdrop-blur-sm">
                      {property.photos.length} photo{property.photos.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <ManagementStatusBadge
                        availability={property.availability_status}
                        verification={property.verification_status}
                      />
                      <VerificationBadge status={property.verification_status} />
                      <span className="text-[0.72rem] text-ink/40">{property.reference}</span>
                    </div>

                    <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-primary-900">
                      {property.title}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8rem] text-ink/55">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-secondary-600" aria-hidden="true" />
                        {neighborhoodName(property.neighborhood_id)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <UserRound className="size-3.5 text-secondary-600" aria-hidden="true" />
                        {agentName(property.agent_id)}
                      </span>
                      <span>
                        {PROPERTY_TYPE_LABELS[property.property_type]} · {property.bedrooms} ch. ·{' '}
                        {property.surface_area} m²
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-end gap-x-4 gap-y-1">
                      <p className="font-display text-xl font-semibold text-primary-900">
                        {formatCurrency(property.monthly_price)}
                        <span className="font-sans text-[0.72rem] font-medium text-ink/45"> /mois</span>
                      </p>
                      <p className="text-[0.74rem] text-ink/45">
                        Mise à jour {formatRelativeTime(property.updated_at)}
                        {property.published_at && isPublic && (
                          <> · publiée le {formatDateShort(property.published_at)}</>
                        )}
                        {property.last_verified_at && property.verification_status === 'approved' && (
                          <> · vérifiée le {formatDateShort(property.last_verified_at)}</>
                        )}
                      </p>
                    </div>

                    {isRejected && property.rejection_reason && (
                      <div className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-[0.8rem] leading-relaxed text-red-800">
                        <span className="font-semibold">Motif du rejet : </span>
                        {property.rejection_reason}
                      </div>
                    )}

                    {isPending && (
                      <p className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3.5 py-2.5 text-[0.8rem] leading-relaxed text-amber-900">
                        Soumise le {formatDateShort(property.updated_at)} — en attente d’une décision
                        administrative. Elle n’est pas visible dans le catalogue public.
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      {isPending && (
                        <Button
                          size="sm"
                          onClick={() => setReviewProperty(property)}
                          leftIcon={<ClipboardCheck className="size-4" aria-hidden="true" />}
                        >
                          Examiner
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setManageProperty(property)}
                        leftIcon={<Settings2 className="size-4" aria-hidden="true" />}
                      >
                        Gérer le statut
                      </Button>
                      {isPublic && (
                        <Link
                          to={`/properties/${property.id}`}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[0.8rem] font-semibold text-secondary-700 transition-colors hover:bg-secondary-50"
                        >
                          <Eye className="size-4" aria-hidden="true" />
                          Voir la fiche publique
                        </Link>
                      )}
                      {isRejected && (
                        <ButtonLink
                          to="/admin/properties"
                          size="sm"
                          variant="ghost"
                          onClick={resetFilters}
                        >
                          Voir toutes les annonces
                        </ButtonLink>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/50">
        Règle de gouvernance : un administrateur ne peut pas approuver une annonce dont il serait
        lui-même l’agent. Toute validation, rejet ou modification de disponibilité est consignée
        dans le journal d’activité.
      </p>

      <PropertyManageModal
        open={manageProperty !== null}
        property={manageProperty}
        onClose={() => setManageProperty(null)}
        onReview={(property) => setReviewProperty(property)}
      />

      <PropertyReviewModal
        open={reviewProperty !== null}
        property={reviewProperty}
        onClose={() => setReviewProperty(null)}
      />
    </div>
  );
}
