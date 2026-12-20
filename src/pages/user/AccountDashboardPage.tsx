import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Heart,
  Search,
  Sparkles,
} from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { VisitStatusBadge } from '@/components/property/PropertyStatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { usePublicProperties } from '@/hooks/useProperties';
import { useVisits } from '@/hooks/useVisits';
import { userService } from '@/services/api/userService';
import { formatToday, formatVisitDate, formatTimeSlot } from '@/utils/formatDate';
import { isActiveVisitStatus } from '@/utils/labels';

export function AccountDashboardPage() {
  const { user } = useAuth();
  const { favoriteIds, count: favoritesCount } = useFavorites();
  const userId = user?.id ?? '';

  const visitsQuery = useVisits({ user_id: userId }, { enabled: Boolean(userId) });
  const favoritesQuery = useQuery({
    queryKey: ['favorites', 'list', userId],
    queryFn: () => userService.listFavoriteProperties(userId),
    enabled: Boolean(userId) && user?.role === 'user',
  });
  const neighborhoodsQuery = useNeighborhoods();
  const recommendedQuery = usePublicProperties({ per_page: 6, sort: 'newest' });

  if (!user) return null;

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const neighborhoodName = (id: string) => neighborhoods.find((item) => item.id === id)?.name;

  const visits = visitsQuery.data ?? [];
  const activeVisits = visits.filter((visit) => isActiveVisitStatus(visit.status));
  const completedVisits = visits.filter((visit) => visit.status === 'completed');
  const upcomingVisits = [...activeVisits].sort((a, b) =>
    `${a.preferred_date}${a.preferred_time}`.localeCompare(`${b.preferred_date}${b.preferred_time}`),
  );
  const nextVisit = upcomingVisits[0];

  const favoriteViews = (favoritesQuery.data ?? []).filter(
    (view) => view.is_available && favoriteIds.includes(view.property.id),
  );
  const recentFavorites = favoriteViews.slice(0, 3);

  const recommended = (recommendedQuery.data?.data ?? [])
    .filter((property) => !favoriteIds.includes(property.id))
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={formatToday()}
        title={`Bonjour, ${user.first_name} 👋`}
        description="Retrouvez vos favoris, vos demandes de visite et quelques suggestions de logements vérifiés à Brazzaville."
        actions={
          <ButtonLink
            to="/properties"
            leftIcon={<Search className="size-4" aria-hidden="true" />}
          >
            Explorer les logements
          </ButtonLink>
        }
      />

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Favoris enregistrés"
          value={favoritesCount}
          icon={Heart}
          tone="rose"
          hint="Logements sauvegardés sur votre compte"
          to="/account/favorites"
          linkLabel="Voir mes favoris"
        />
        <StatCard
          label="Visites à venir"
          value={upcomingVisits.length}
          icon={CalendarClock}
          tone="accent"
          hint="Demandes actives en attente ou confirmées"
          to="/account/visits"
          linkLabel="Suivre mes visites"
        />
        <StatCard
          label="Visites effectuées"
          value={completedVisits.length}
          icon={CheckCircle2}
          tone="secondary"
          hint="Rendez-vous déjà honorés"
        />
        <StatCard
          label="Demandes de visite"
          value={visits.length}
          icon={CalendarCheck}
          tone="primary"
          hint="Total depuis la création de votre compte"
        />
      </div>

      {/* Prochaine visite + aperçu */}
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-primary-900">Prochaine visite</h2>
            <Link
              to="/account/visits"
              className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
            >
              Toutes mes visites
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {visitsQuery.isLoading ? (
            <div className="mt-5 space-y-3">
              <div className="skeleton h-24 rounded-2xl" />
              <div className="skeleton h-12 w-2/3 rounded-xl" />
            </div>
          ) : visitsQuery.isError ? (
            <ErrorState
              className="mt-5"
              title="Visites indisponibles"
              message="Impossible de charger vos demandes de visite."
              onRetry={() => void visitsQuery.refetch()}
            />
          ) : nextVisit ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-primary-900/8">
              <div className="flex flex-col gap-4 bg-primary-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <VisitStatusBadge status={nextVisit.status} />
                    <span className="text-[0.72rem] text-primary-100/60">{nextVisit.reference}</span>
                  </div>
                  <p className="mt-2 font-display text-xl font-semibold">{nextVisit.property.title}</p>
                  <p className="mt-1 text-[0.82rem] text-primary-100/65">
                    {nextVisit.property.neighborhood_name} ·{' '}
                    {nextVisit.property.monthly_price.toLocaleString('fr-FR')} FCFA / mois
                  </p>
                </div>
                <div className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur">
                  <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-accent-300">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    Rendez-vous
                  </p>
                  <p className="mt-1 text-sm font-semibold capitalize">
                    {formatVisitDate(nextVisit.preferred_date, { short: true })}
                  </p>
                  <p className="flex items-center gap-1.5 text-[0.8rem] text-primary-100/70">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {formatTimeSlot(nextVisit.preferred_time)}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[0.82rem] leading-relaxed text-ink/60">
                  {nextVisit.status === 'pending'
                    ? 'L’agent en charge doit encore confirmer ce créneau.'
                    : nextVisit.status === 'rescheduled'
                      ? 'L’agent vous a proposé un nouveau créneau : contactez-le pour confirmer.'
                      : 'Créneau confirmé. L’agent vous contactera si nécessaire avant la visite.'}
                </p>
                <Link
                  to="/account/visits"
                  className="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
                >
                  Voir le détail
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              className="mt-5 border-0 bg-primary-50/40 py-8"
              icon={CalendarCheck}
              title="Aucune visite planifiée"
              description="Choisissez un logement qui vous plaît et proposez un créneau à l’agent en charge."
              action={
                <ButtonLink to="/properties" size="sm">
                  Trouver un logement
                </ButtonLink>
              }
            />
          )}

          {upcomingVisits.length > 1 && (
            <ul className="mt-4 divide-y divide-line">
              {upcomingVisits.slice(1, 4).map((visit) => (
                <li key={visit.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
                    <CalendarCheck className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-primary-900">{visit.property.title}</p>
                    <p className="text-[0.76rem] text-ink/50">
                      {formatVisitDate(visit.preferred_date, { short: true })} ·{' '}
                      {formatTimeSlot(visit.preferred_time)}
                    </p>
                  </div>
                  <VisitStatusBadge status={visit.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Favoris récents */}
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-primary-900">Favoris récents</h2>
            <Link
              to="/account/favorites"
              className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
            >
              Tous mes favoris
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {favoritesQuery.isLoading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <div className="skeleton h-20 w-28 rounded-xl" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="skeleton h-3.5 w-3/4 rounded-full" />
                    <div className="skeleton h-3 w-1/2 rounded-full" />
                    <div className="skeleton h-4 w-24 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentFavorites.length === 0 ? (
            <EmptyState
              className="mt-5 border-0 bg-primary-50/40 py-8"
              icon={Heart}
              title="Pas encore de favoris"
              description="Cliquez sur le cœur d’un logement pour le retrouver ici à votre prochaine connexion."
              action={
                <ButtonLink to="/properties" size="sm" variant="outline">
                  Parcourir le catalogue
                </ButtonLink>
              }
            />
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {recentFavorites.map(({ property }) => (
                <li key={property.id}>
                  <Link
                    to={`/properties/${property.id}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-primary-900/8 p-2.5 transition-all hover:border-primary-900/15 hover:bg-primary-50/40"
                  >
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-primary-50">
                      <img
                        src={property.photos[0]?.url}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug text-primary-900">
                        {property.title}
                      </p>
                      <p className="mt-1 text-[0.76rem] text-ink/50">
                        {neighborhoodName(property.neighborhood_id) ?? 'Brazzaville'} ·{' '}
                        {property.reference}
                      </p>
                      <p className="mt-1 text-[0.84rem] font-semibold text-primary-800">
                        {property.monthly_price.toLocaleString('fr-FR')} FCFA
                        <span className="font-normal text-ink/45"> /mois</span>
                      </p>
                    </div>
                    <ArrowRight
                      className="size-4 shrink-0 text-ink/25 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-800"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recommandations */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Sélection pour vous
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-primary-900">
              Logements récemment vérifiés
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              Quelques idées pour prolonger votre recherche à Brazzaville.
            </p>
          </div>
          <ButtonLink
            to="/properties"
            variant="outline"
            size="sm"
            rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            className="shrink-0 self-start sm:self-auto"
          >
            Tout le catalogue
          </ButtonLink>
        </div>

        {recommendedQuery.isLoading ? (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        ) : recommended.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={Search}
            title="Aucune nouvelle suggestion"
            description="Vous avez déjà enregistré tous les logements récents. Explorez le catalogue complet pour en découvrir d’autres."
          />
        ) : (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {recommended.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                neighborhoodName={neighborhoodName(property.neighborhood_id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
