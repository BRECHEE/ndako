import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  MapPinned,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { ActivityList } from '@/components/dashboard/ActivityList';
import { ActivityBarChart, DonutChart, type DonutSegment } from '@/components/dashboard/DashboardChart';
import { StatCard } from '@/components/dashboard/StatCard';
import { PropertyReviewModal } from '@/components/property/PropertyReviewModal';
import { ManagementStatusBadge } from '@/components/property/PropertyStatusBadge';
import { useActivity } from '@/hooks/useActivity';
import { useAuth } from '@/hooks/useAuth';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useManagedProperties } from '@/hooks/useProperties';
import { useUsers } from '@/hooks/useUsers';
import { useVisits } from '@/hooks/useVisits';
import { monthlyActivity } from '@/data/statistics';
import { formatDateShort, formatRelativeTime, formatToday } from '@/utils/formatDate';
import { isActiveVisitStatus } from '@/utils/labels';
import type { Property } from '@/types/property';

const STATUS_COLORS: Record<string, string> = {
  Publiées: '#1D765B',
  'En attente': '#C8A96B',
  'Brouillons / rejetées': '#94A3B8',
  Indisponibles: '#64748B',
  Louées: '#123C32',
  Archivées: '#CBD5E1',
};

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [reviewProperty, setReviewProperty] = useState<Property | null>(null);

  const propertiesQuery = useManagedProperties({ sort: 'updated' });
  const usersQuery = useUsers();
  const visitsQuery = useVisits();
  const neighborhoodsQuery = useNeighborhoods();
  const activityQuery = useActivity({ limit: 8 });

  const properties = propertiesQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const visits = visitsQuery.data ?? [];
  const neighborhoods = neighborhoodsQuery.data ?? [];

  const neighborhoodName = (id: string) =>
    neighborhoods.find((item) => item.id === id)?.name ?? 'Brazzaville';

  const pendingQueue = properties
    .filter(
      (item) => item.availability_status === 'pending' && item.verification_status === 'pending',
    )
    .sort((a, b) => a.updated_at.localeCompare(b.updated_at));

  const published = properties.filter(
    (item) => item.availability_status === 'available' && item.verification_status === 'approved',
  );
  const rejected = properties.filter((item) => item.verification_status === 'rejected');
  const tenants = users.filter((item) => item.role === 'user');
  const agents = users.filter((item) => item.role === 'agent');
  const activeVisits = visits.filter((visit) => isActiveVisitStatus(visit.status));
  const pendingVisits = visits.filter((visit) => visit.status === 'pending');

  const donutData: DonutSegment[] = [
    {
      label: 'Publiées',
      value: published.length,
      color: STATUS_COLORS['Publiées'],
    },
    {
      label: 'En attente',
      value: properties.filter((item) => item.availability_status === 'pending').length,
      color: STATUS_COLORS['En attente'],
    },
    {
      label: 'Brouillons / rejetées',
      value: properties.filter((item) => item.availability_status === 'draft').length,
      color: STATUS_COLORS['Brouillons / rejetées'],
    },
    {
      label: 'Indisponibles',
      value: properties.filter((item) => item.availability_status === 'unavailable').length,
      color: STATUS_COLORS['Indisponibles'],
    },
    {
      label: 'Louées',
      value: properties.filter((item) => item.availability_status === 'rented').length,
      color: STATUS_COLORS['Louées'],
    },
    {
      label: 'Archivées',
      value: properties.filter((item) => item.availability_status === 'archived').length,
      color: STATUS_COLORS['Archivées'],
    },
  ];

  const totalListings = properties.length;
  const lastPoint = monthlyActivity[monthlyActivity.length - 1];
  const visitsTrend = monthlyActivity.length > 1
    ? lastPoint.visits - monthlyActivity[monthlyActivity.length - 2].visits
    : 0;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={`Administration · ${formatToday()}`}
        title={`Bonjour, ${user?.first_name ?? 'Administrateur'}`}
        description="Vue d’ensemble de la plateforme : validez les annonces en attente, supervisez les comptes, les quartiers et les visites. Chaque décision importante est tracée dans le journal d’activité."
        actions={
          <ButtonLink
            to="/admin/properties"
            leftIcon={<ClipboardCheck className="size-4" aria-hidden="true" />}
          >
            Examiner les annonces
            {pendingQueue.length > 0 && (
              <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[0.7rem] font-bold">
                {pendingQueue.length}
              </span>
            )}
          </ButtonLink>
        }
      />

      {/* KPI principaux */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Annonces en attente"
          value={pendingQueue.length}
          icon={Clock}
          tone="amber"
          hint="À examiner avant publication"
          to="/admin/properties"
          linkLabel="Ouvrir la file de validation"
        />
        <StatCard
          label="Annonces publiées"
          value={published.length}
          icon={CheckCircle2}
          tone="secondary"
          hint={`${totalListings} annonces au total, tous statuts confondus`}
          to="/admin/properties"
          linkLabel="Gérer les annonces"
        />
        <StatCard
          label="Comptes actifs"
          value={tenants.length + agents.length}
          icon={Users}
          tone="primary"
          hint={`${tenants.length} locataires · ${agents.length} agents partenaires`}
          to="/admin/users"
          linkLabel="Gérer les comptes"
        />
        <StatCard
          label="Visites actives"
          value={activeVisits.length}
          icon={CalendarCheck}
          tone="accent"
          hint={`${pendingVisits.length} en attente de confirmation par un agent`}
          to="/admin/activity"
          linkLabel="Voir le journal"
        />
      </div>

      {/* File de validation + répartition */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                File de validation
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-primary-900">
                Annonces soumises par les agents
              </h2>
              <p className="mt-0.5 text-[0.82rem] text-ink/50">
                Les annonces restent invisibles au public tant qu’un administrateur ne les a pas approuvées.
              </p>
            </div>
            <Link
              to="/admin/properties?statut=pending"
              className="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
            >
              Toutes les annonces
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {propertiesQuery.isLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="skeleton h-24 rounded-2xl" />
              ))}
            </div>
          ) : pendingQueue.length === 0 ? (
            <EmptyState
              className="mt-5 border-0 bg-secondary-50/50 py-9"
              icon={CheckCircle2}
              title="Aucune annonce en attente"
              description="Toutes les annonces soumises ont été examinées. Les nouvelles soumissions des agents apparaîtront ici."
            />
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {pendingQueue.slice(0, 4).map((property) => {
                const agent = agents.find((item) => item.id === property.agent_id);
                return (
                  <li
                    key={property.id}
                    className="flex flex-col gap-4 rounded-2xl border border-primary-900/8 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-primary-50 sm:h-20 sm:w-28">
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
                      <p className="mt-0.5 text-[0.78rem] text-ink/55">
                        {neighborhoodName(property.neighborhood_id)} ·{' '}
                        {agent ? `${agent.first_name} ${agent.last_name}` : 'Agent inconnu'} ·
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
                );
              })}
            </ul>
          )}

          {rejected.length > 0 && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50/70 px-3.5 py-3 text-[0.8rem] leading-relaxed text-red-800">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>
                {rejected.length} annonce{rejected.length > 1 ? 's ont' : ' a'} été rejetée
                {rejected.length > 1 ? 's' : ''} avec un motif. Les agents concernés doivent la
                corriger avant de la soumettre à nouveau.
              </span>
            </p>
          )}
        </section>

        <div className="flex flex-col gap-6">
          {/* Répartition des annonces */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-xl font-semibold text-primary-900">
              Répartition des annonces
            </h2>
            <p className="mt-0.5 text-[0.82rem] text-ink/50">
              Par statut de disponibilité et de vérification.
            </p>
            {propertiesQuery.isLoading ? (
              <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
                <div className="skeleton size-44 shrink-0 rounded-full" />
                <div className="w-full flex-1 space-y-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="skeleton h-4 rounded-full" />
                  ))}
                </div>
              </div>
            ) : (
              <DonutChart
                className="mt-5 flex-col sm:flex-col"
                data={donutData}
                centerValue={String(totalListings)}
                centerLabel="Annonces"
              />
            )}
            <p className="mt-4 border-t border-line pt-3 text-[0.76rem] leading-relaxed text-ink/45">
              Seules les annonces « Publiées » (validées et disponibles) figurent dans le catalogue
              public.
            </p>
          </section>

          {/* Accès rapides */}
          <section className="grid grid-cols-2 gap-3">
            <Link
              to="/admin/users"
              className="group rounded-2xl border border-primary-900/8 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary-800 transition-colors group-hover:bg-primary-800 group-hover:text-accent-400">
                <Users className="size-[1.1rem]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-primary-900">Comptes</p>
              <p className="mt-0.5 text-[0.76rem] text-ink/50">
                {tenants.length} locataires, {agents.length} agents
              </p>
            </Link>
            <Link
              to="/admin/neighborhoods"
              className="group rounded-2xl border border-primary-900/8 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary-800 transition-colors group-hover:bg-primary-800 group-hover:text-accent-400">
                <MapPinned className="size-[1.1rem]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-primary-900">Quartiers</p>
              <p className="mt-0.5 text-[0.76rem] text-ink/50">
                {neighborhoods.length} quartiers référencés
              </p>
            </Link>
          </section>
        </div>
      </div>

      {/* Tendance + activité */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-primary-900">
                Tendance des 6 derniers mois
              </h2>
              <p className="mt-0.5 text-[0.82rem] text-ink/50">
                Demandes de visite et nouvelles annonces publiées (données agrégées de démonstration).
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-secondary-50 px-3 py-1 text-[0.72rem] font-semibold text-secondary-700">
              {visitsTrend >= 0 ? '+' : ''}
              {visitsTrend} visites ce mois-ci
            </span>
          </div>
          <ActivityBarChart data={monthlyActivity} className="mt-6" />
          <p className="mt-4 border-t border-line pt-3 text-[0.76rem] leading-relaxed text-ink/45">
            Les tendances mensuelles sont des données fictives de démonstration, indépendantes des
            annonces et visites enregistrées dans la base locale.
          </p>
        </section>

        <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-primary-900">
                Activité récente
              </h2>
              <p className="mt-0.5 text-[0.82rem] text-ink/50">
                Dernières décisions et modifications tracées.
              </p>
            </div>
            <Link
              to="/admin/activity"
              className="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] font-semibold text-secondary-700 hover:text-secondary-800"
            >
              Tout le journal
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          {activityQuery.isLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="skeleton h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <ActivityList logs={(activityQuery.data ?? []).slice(0, 7)} className="mt-4" />
          )}
          <p className="mt-4 border-t border-line pt-3 text-[0.76rem] text-ink/45">
            Dernière mise à jour des données : {formatDateShort(new Date().toISOString())}.
          </p>
        </section>
      </div>

      <PropertyReviewModal
        open={reviewProperty !== null}
        property={reviewProperty}
        onClose={() => setReviewProperty(null)}
      />
    </div>
  );
}
