import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarClock,
  Eye,
  Pencil,
  Plus,
  Search,
  SearchX,
  Settings2,
} from 'lucide-react';
import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/PageHeader';
import { PropertyImage } from '@/components/property/PropertyImage';
import { PropertyManageModal } from '@/components/property/PropertyManageModal';
import { ManagementStatusBadge, VerificationBadge } from '@/components/property/PropertyStatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useManagedProperties } from '@/hooks/useProperties';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateShort, formatRelativeTime } from '@/utils/formatDate';
import { MANAGEMENT_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '@/utils/labels';
import { matchesStatusGroup } from '@/utils/propertyStatus';
import { MANAGEMENT_STATUS_GROUPS, type ManagementStatusGroup, type Property } from '@/types/property';
import { cn } from '@/utils/cn';

function countForStatus(listings: Property[], status: ManagementStatusGroup): number {
  if (status === 'all') return listings.length;
  return listings.filter((item) => matchesStatusGroup(item, status)).length;
}

export function AgentPropertiesPage() {
  const { user } = useAuth();
  const agentId = user?.id ?? '';
  const [status, setStatus] = useState<ManagementStatusGroup>('all');
  const [search, setSearch] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const propertiesQuery = useManagedProperties(
    { agent_id: agentId, sort: 'updated' },
    { enabled: Boolean(agentId) },
  );
  const neighborhoodsQuery = useNeighborhoods();

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const neighborhoodName = (id: string) =>
    neighborhoods.find((item) => item.id === id)?.name ?? 'Brazzaville';

  const allListings = propertiesQuery.data ?? [];

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return allListings.filter((item) => {
      if (status !== 'all' && !matchesStatusGroup(item, status)) return false;
      if (!needle) return true;
      return [
        item.title,
        item.reference,
        item.description,
        neighborhoodName(item.neighborhood_id),
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allListings, status, search, neighborhoods]);

  if (!user) return null;

  const visibleTabs = MANAGEMENT_STATUS_GROUPS.filter(
    (group) => group === 'all' || countForStatus(allListings, group) > 0,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`Espace agent · ${user.agency_name ?? 'Ndako Partenaires'}`}
        title="Mes annonces"
        description="Créez des brouillons, soumettez-les à validation, corrigez les annonces rejetées et faites évoluer la disponibilité de vos logements. Toute annonce doit être approuvée par un administrateur avant publication."
        actions={
          <ButtonLink to="/agent/properties/new" leftIcon={<Plus className="size-4" aria-hidden="true" />}>
            Nouvelle annonce
          </ButtonLink>
        }
      />

      {/* Filtres par statut */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filtrer par statut">
        {visibleTabs.map((group) => {
          const active = status === group;
          const count = countForStatus(allListings, group);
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
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Recherche */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary-900/8 bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <Input
          containerClassName="w-full sm:max-w-md"
          aria-label="Rechercher dans mes annonces"
          placeholder="Rechercher par titre, référence, quartier…"
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <p className="text-[0.82rem] text-ink/55">
          <span className="font-semibold text-primary-900">{filtered.length}</span> annonce
          {filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''} sur {allListings.length}
        </p>
      </div>

      {propertiesQuery.isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-3xl border border-primary-900/8 bg-white p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="skeleton h-40 w-full rounded-2xl sm:h-32 sm:w-48" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="skeleton h-5 w-40 rounded-full" />
                  <div className="skeleton h-6 w-3/4 rounded-lg" />
                  <div className="skeleton h-4 w-1/2 rounded-full" />
                  <div className="skeleton h-9 w-48 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : propertiesQuery.isError ? (
        <ErrorState
          title="Impossible de charger vos annonces"
          message="Une erreur est survenue lors de la récupération de vos annonces."
          onRetry={() => void propertiesQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={search.trim() ? SearchX : Building2}
          title={
            search.trim()
              ? 'Aucune annonce ne correspond à votre recherche'
              : status === 'all'
                ? 'Vous n’avez pas encore d’annonce'
                : `Aucune annonce dans « ${MANAGEMENT_STATUS_LABELS[status]} »`
          }
          description={
            search.trim()
              ? 'Essayez avec une autre référence, un autre titre ou un autre quartier.'
              : status === 'all'
                ? 'Créez votre premier brouillon : ajoutez des photos, une description précise et les coordonnées privées du propriétaire, puis soumettez-le à validation.'
                : 'Changez d’onglet pour consulter vos autres annonces.'
          }
          action={
            search.trim() ? (
              <Button variant="outline" onClick={() => setSearch('')}>
                Effacer la recherche
              </Button>
            ) : status !== 'all' ? (
              <Button variant="outline" onClick={() => setStatus('all')}>
                Voir toutes mes annonces
              </Button>
            ) : (
              <ButtonLink to="/agent/properties/new" leftIcon={<Plus className="size-4" aria-hidden="true" />}>
                Créer une annonce
              </ButtonLink>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((property) => {
            const isPublic = property.availability_status === 'available' && property.verification_status === 'approved';
            const isRejected = property.verification_status === 'rejected';
            return (
              <article
                key={property.id}
                className="rounded-3xl border border-primary-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(18,60,50,0.04),0_12px_30px_-26px_rgba(18,60,50,0.22)] sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row">
                  <Link
                    to={`/agent/properties/${property.id}/edit`}
                    className="relative block h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-primary-50 lg:h-36 lg:w-56"
                    aria-label={`Modifier ${property.title}`}
                  >
                    <PropertyImage src={property.photos[0]?.url} alt={property.title} />
                    <span className="absolute bottom-2 left-2 rounded-full bg-primary-950/65 px-2.5 py-1 text-[0.66rem] font-semibold text-white backdrop-blur-sm">
                      {property.photos.length} photo{property.photos.length > 1 ? 's' : ''}
                    </span>
                  </Link>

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
                    <p className="mt-1 text-[0.82rem] text-ink/55">
                      {neighborhoodName(property.neighborhood_id)} · {PROPERTY_TYPE_LABELS[property.property_type]} ·{' '}
                      {property.bedrooms} ch. · {property.surface_area} m²
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-end gap-x-4 gap-y-1">
                      <p className="font-display text-xl font-semibold text-primary-900">
                        {formatCurrency(property.monthly_price)}
                        <span className="font-sans text-[0.72rem] font-medium text-ink/45"> /mois</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-[0.74rem] text-ink/45">
                        <CalendarClock className="size-3.5" aria-hidden="true" />
                        Mise à jour {formatRelativeTime(property.updated_at)}
                        {property.published_at && isPublic && (
                          <> · publiée le {formatDateShort(property.published_at)}</>
                        )}
                      </p>
                    </div>

                    {isRejected && property.rejection_reason && (
                      <div className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-[0.8rem] leading-relaxed text-red-800">
                        <span className="font-semibold">Motif du rejet : </span>
                        {property.rejection_reason}
                      </div>
                    )}

                    {property.availability_status === 'pending' && property.verification_status === 'pending' && (
                      <p className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3.5 py-2.5 text-[0.8rem] leading-relaxed text-amber-900">
                        Annonce soumise le {formatDateShort(property.updated_at)} — en attente de l’examen
                        par un administrateur. Elle n’est pas encore visible publiquement.
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedProperty(property)}
                        leftIcon={<Settings2 className="size-4" aria-hidden="true" />}
                      >
                        Gérer le statut
                      </Button>
                      <Link
                        to={`/agent/properties/${property.id}/edit`}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-primary-800/15 bg-white/60 px-3.5 text-[0.8rem] font-semibold text-primary-900 transition-colors hover:border-primary-800/30 hover:bg-white"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Modifier
                      </Link>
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
                        <Link
                          to={`/agent/properties/${property.id}/edit`}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3.5 text-[0.8rem] font-semibold text-white transition-colors hover:bg-red-700"
                        >
                          Corriger l’annonce
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PropertyManageModal
        open={selectedProperty !== null}
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
      />
    </div>
  );
}
