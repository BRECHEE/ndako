import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { ActivityList } from '@/components/dashboard/ActivityList';
import { StatCard } from '@/components/dashboard/StatCard';
import { ManagementStatusBadge, VisitStatusBadge } from '@/components/property/PropertyStatusBadge';
import { useActivity } from '@/hooks/useActivity';
import { useAuth } from '@/hooks/useAuth';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useManagedProperties } from '@/hooks/useProperties';
import { useVisits } from '@/hooks/useVisits';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatVisitDate, formatTimeSlot } from '@/utils/formatDate';
import { isActiveVisitStatus, PROPERTY_TYPE_LABELS } from '@/utils/labels';

export function AgentDashboardPage() {
  const { user } = useAuth();
  const agentId = user?.id ?? '';

  const propertiesQuery = useManagedProperties(
    { agent_id: agentId, sort: 'updated' },
    { enabled: Boolean(agentId) },
  );
  const visitsQuery = useVisits({ agent_id: agentId }, { enabled: Boolean(agentId) });
  const activityQuery = useActivity({ agent_id: agentId, limit: 6 }, { enabled: Boolean(agentId) });
  const neighborhoodsQuery = useNeighborhoods();

  if (!user) return null;

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const neighborhoodName = (id: string) => neighborhoods.find((item) => item.id === id)?.name ?? 'Brazzaville';

  const listings = propertiesQuery.data ?? [];
  const published = listings.filter(
    (item) => item.availability_status === 'available' && item.verification_status === 'approved',
  );
  const pending = listings.filter(
    (item) => item.availability_status === 'pending' && item.verification_status === 'pending',
  );
  const rejected = listings.filter(
    (item) => item.availability_status === 'draft' && item.verification_status === 'rejected',
  );
  const drafts = listings.filter(
    (item) => item.availability_status === 'draft' && item.verification_status !== 'rejected',
  );

  const visits = visitsQuery.data ?? [];
  const pendingVisits = visits.filter((visit) => visit.status === 'pending');
  const activeVisits = visits
    .filter((visit) => isActiveVisitStatus(visit.status))
    .sort((a, b) =>
      `${a.preferred_date}${a.preferred_time}`.localeCompare(`${b.preferred_date}${b.preferred_time}`),
    );
  const recentListings = listings.slice(0, 5);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={`Espace agent · ${user.agency_name ?? 'Ndako Partenaires'}`}
        title={`Bonjour, ${user.first_name}`}
        description="Pilotez vos annonces, soumettez vos brouillons à validation et suivez les demandes de visite de vos locataires."
        actions={
          <ButtonLink
            to="/agent/properties/new"
            leftIcon={<Plus className="size-4" aria-hidden="true" />}
          >
            Nouvelle annonce
          </ButtonLink>
        }
      />

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Annonces publiées"
          value={published.length}
          icon={CheckCircle2}
          tone="secondary"
          hint="Validées par l’administration et visibles au public"
          to="/agent/properties"
          linkLabel="Gérer mes annonces"
        />
        <StatCard
          label="En attente de validation"
          value={pending.length}
          icon={Clock}
          tone="amber"
          hint="Examinées par un administrateur sous 24 h"
          to="/agent/properties"
          linkLabel="Voir les annonces en attente"
        />
        <StatCard
          label="Visites à confirmer"
          value={pendingVisits.length}
          icon={CalendarClock}
          tone="accent"
          hint="Demandes reçues en attente de votre réponse"
          to="/agent/visits"
          linkLabel="Traiter les demandes"
        />
        <StatCard
          label="Visites à venir"
          value={activeVisits.length}
          icon={CalendarCheck}
          tone="primary"
          hint="Demandes actives (en attente, confirmées, reportées)"
          to="/agent/visits"
          linkLabel="Voir mon planning"
        />
      </div>

      {/* Alertes */}
      {(rejected.length > 0 || pending.length > 0) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {rejected.length > 0 && (
            <div className="flex items-start gap-3.5 rounded-2xl border border-red-100 bg-red-50 px-4 py-4 sm:px-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-red-600">
                <ShieldAlert className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-800">
                  {rejected.length} annonce{rejected.length > 1 ? 's' : ''} rejetée
                  {rejected.length > 1 ? 's' : ''} à corriger
                </p>
                <p className="mt-0.5 text-[0.82rem] leading-relaxed text-red-700/80">
                  Prenez connaissance du motif, corrigez l’annonce puis soumettez-la à nouveau.
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  {rejected.slice(0, 3).map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/agent/properties/${item.id}/edit`}
                        className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-red-800 underline-offset-2 hover:underline"
                      >
                        {item.title}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {(pending.length > 0 || drafts.length > 0) && (
            <div className="flex items-start gap-3.5 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-4 py-4 sm:px-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-amber-600">
                <AlertTriangle className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-amber-900">Annonces en cours de validation</p>
                <p className="mt-0.5 text-[0.82rem] leading-relaxed text-amber-800/80">
                  {pending.length > 0
                    ? `${pending.length} annonce${pending.length > 1 ? 's sont' : ' est'} en attente d’examen par un administrateur.`
                    : 'Aucune annonce en attente.'}
                  {drafts.length > 0 &&
                    ` ${drafts.length} brouillon${drafts.length > 1 ? 's' : ''} ${drafts.length > 1 ? 'ne sont' : 'n’est'} pas encore soumis${drafts.length > 1 ? '' : ''}.`}
                </p>
                <Link
                  to="/agent/properties"
                  className="mt-2 inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-amber-900 underline-offset-2 hover:underline"
                >
                  Suivre mes annonces
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        {/* Dernières annonces */}
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-primary-900">Mes dernières annonces</h2>
              <p className="mt-0.5 text-[0.82rem] text-ink/50">
                {listings.length} annonce{listings.length > 1 ? 's' : ''} au total · mises à jour récentes
              </p>
            </div>
            <Link
              to="/agent/properties"
              className="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
            >
              Tout gérer
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {propertiesQuery.isLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton h-20 rounded-2xl" />
              ))}
            </div>
          ) : propertiesQuery.isError ? (
            <ErrorState
              className="mt-5"
              title="Annonces indisponibles"
              message="Impossible de charger vos annonces pour le moment."
              onRetry={() => void propertiesQuery.refetch()}
            />
          ) : recentListings.length === 0 ? (
            <EmptyState
              className="mt-5 border-0 bg-primary-50/40 py-8"
              icon={Building2}
              title="Aucune annonce pour l’instant"
              description="Créez votre premier brouillon : il devra être soumis à validation par un administrateur avant publication."
              action={
                <ButtonLink to="/agent/properties/new" size="sm" leftIcon={<Plus className="size-4" aria-hidden="true" />}>
                  Créer une annonce
                </ButtonLink>
              }
            />
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recentListings.map((property) => (
                <li key={property.id} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center">
                  <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-primary-50 sm:w-28">
                    {property.photos[0]?.url ? (
                      <img
                        src={property.photos[0].url}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid size-full place-items-center text-primary-700/30">
                        <Building2 className="size-6" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ManagementStatusBadge
                        availability={property.availability_status}
                        verification={property.verification_status}
                      />
                      <span className="text-[0.7rem] text-ink/40">{property.reference}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-primary-900">
                      {property.title}
                    </p>
                    <p className="mt-0.5 text-[0.76rem] text-ink/50">
                      {neighborhoodName(property.neighborhood_id)} · {PROPERTY_TYPE_LABELS[property.property_type]} ·{' '}
                      {formatCurrency(property.monthly_price)} / mois
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {property.verification_status === 'approved' && property.availability_status === 'available' && (
                      <Link
                        to={`/properties/${property.id}`}
                        className="rounded-lg border border-primary-900/10 px-3 py-2 text-[0.76rem] font-semibold text-primary-900 transition-colors hover:bg-primary-50"
                      >
                        Voir la fiche
                      </Link>
                    )}
                    <Link
                      to={`/agent/properties/${property.id}/edit`}
                      className="rounded-lg bg-primary-800 px-3 py-2 text-[0.76rem] font-semibold text-white transition-colors hover:bg-primary-700"
                    >
                      Modifier
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-6">
          {/* Prochaines visites */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-primary-900">Visites à venir</h2>
              <Link
                to="/agent/visits"
                className="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
              >
                Toutes
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {visitsQuery.isLoading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="skeleton h-16 rounded-xl" />
                ))}
              </div>
            ) : activeVisits.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-primary-900/12 px-4 py-6 text-center text-sm text-ink/50">
                Aucune visite active pour le moment.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {activeVisits.slice(0, 4).map((visit) => (
                  <li
                    key={visit.id}
                    className="flex items-start gap-3 rounded-2xl border border-primary-900/8 px-3.5 py-3"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
                      <CalendarCheck className="size-[1.1rem]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <p className="truncate text-sm font-semibold text-primary-900">
                          {visit.user.first_name} {visit.user.last_name}
                        </p>
                        <VisitStatusBadge status={visit.status} />
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[0.78rem] text-ink/55">
                        {visit.property.title}
                      </p>
                      <p className="mt-1 text-[0.76rem] font-medium text-secondary-700">
                        {formatVisitDate(visit.preferred_date, { short: true })} ·{' '}
                        {formatTimeSlot(visit.preferred_time)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Activité */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-primary-900">Activité récente</h2>
              <Badge tone="neutral">Journal</Badge>
            </div>
            {activityQuery.isLoading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="skeleton h-14 rounded-xl" />
                ))}
              </div>
            ) : (
              <ActivityList logs={activityQuery.data ?? []} className="mt-4" />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
