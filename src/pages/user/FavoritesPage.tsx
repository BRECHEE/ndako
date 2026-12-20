import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Heart, HeartOff, Search } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { PropertyImage } from '@/components/property/PropertyImage';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useToast } from '@/hooks/useToast';
import { userService } from '@/services/api/userService';
import { formatCurrency } from '@/utils/formatCurrency';
import { PROPERTY_TYPE_LABELS } from '@/utils/labels';
import type { FavoritePropertyView } from '@/types/user';

function UnavailableFavoriteCard({ view }: { view: FavoritePropertyView }) {
  const { toggleFavorite } = useFavorites();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  const handleRemove = async () => {
    if (pending) return;
    setPending(true);
    try {
      await toggleFavorite(view.property.id);
      toast.info('Retiré de vos favoris');
    } catch (error) {
      toast.error(
        'Impossible de retirer ce favori',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
      setPending(false);
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-primary-900/8 bg-white opacity-90 shadow-[0_1px_2px_rgba(18,60,50,0.04)] sm:flex-row">
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-primary-50 sm:h-auto sm:w-56">
        <PropertyImage
          src={view.property.photos[0]?.url}
          alt={view.property.title}
          className="size-full object-cover grayscale-[35%]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-primary-950/75 px-2.5 py-1 text-[0.68rem] font-semibold text-white backdrop-blur">
          Plus disponible
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[0.72rem] font-medium text-ink/45">
            {view.property.reference} · {PROPERTY_TYPE_LABELS[view.property.property_type]}
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-primary-900">
            {view.property.title}
          </h3>
          <p className="mt-1 text-sm text-ink/55">
            {formatCurrency(view.property.monthly_price)} / mois
          </p>
          <p className="mt-2 text-[0.8rem] leading-relaxed text-ink/50">
            Ce logement a été loué, retiré ou archivé par son agent. Il n’apparaît plus dans le
            catalogue public.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <ButtonLink to="/properties" variant="outline" size="sm">
            Voir les logements similaires
          </ButtonLink>
          <button
            type="button"
            onClick={() => void handleRemove()}
            disabled={pending}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-[0.8rem] font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 disabled:opacity-55"
          >
            <HeartOff className="size-4" aria-hidden="true" />
            {pending ? 'Retrait…' : 'Retirer'}
          </button>
        </div>
      </div>
    </article>
  );
}

export function FavoritesPage() {
  const { user } = useAuth();
  const { favoriteIds } = useFavorites();
  const userId = user?.id ?? '';
  const neighborhoodsQuery = useNeighborhoods();

  const favoritesQuery = useQuery({
    queryKey: ['favorites', 'list', userId],
    queryFn: () => userService.listFavoriteProperties(userId),
    enabled: Boolean(userId) && user?.role === 'user',
  });

  if (!user) return null;

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const neighborhoodName = (id: string) => neighborhoods.find((item) => item.id === id)?.name;

  const views = (favoritesQuery.data ?? []).filter((view) => favoriteIds.includes(view.property.id));
  const available = views.filter((view) => view.is_available);
  const unavailable = views.filter((view) => !view.is_available);
  const isLoading = favoritesQuery.isLoading;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Ma sélection"
        title="Mes favoris"
        description="Retrouvez ici les logements que vous avez enregistrés. Les biens encore disponibles sont affichés en premier ; les logements loués ou retirés restent visibles pour mémoire."
        actions={
          <ButtonLink to="/properties" variant="outline" leftIcon={<Search className="size-4" aria-hidden="true" />}>
            Continuer à explorer
          </ButtonLink>
        }
      />

      {favoritesQuery.isError ? (
        <ErrorState
          title="Impossible de charger vos favoris"
          message="Une erreur est survenue lors de la récupération de votre sélection."
          onRetry={() => void favoritesQuery.refetch()}
        />
      ) : isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <PropertyCardSkeleton key={index} />
          ))}
        </div>
      ) : views.length === 0 ? (
        <EmptyState
          className="bg-white py-16"
          icon={Heart}
          title="Votre liste de favoris est vide"
          description="Parcourez le catalogue et cliquez sur le cœur d’un logement pour l’enregistrer. Vous le retrouverez ici à chacune de vos connexions."
          action={
            <ButtonLink to="/properties" leftIcon={<Search className="size-4" aria-hidden="true" />}>
              Découvrir les logements
            </ButtonLink>
          }
        />
      ) : (
        <>
          {available.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2.5">
                <h2 className="font-display text-xl font-semibold text-primary-900">
                  Disponibles maintenant
                </h2>
                <span className="rounded-full bg-secondary-50 px-2.5 py-0.5 text-[0.72rem] font-bold text-secondary-700">
                  {available.length}
                </span>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {available.map(({ property }) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    neighborhoodName={neighborhoodName(property.neighborhood_id)}
                  />
                ))}
              </div>
            </section>
          )}

          {unavailable.length > 0 && (
            <section className={available.length > 0 ? 'mt-4' : ''}>
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-semibold text-primary-900">
                  Bientôt plus disponibles
                </h2>
                <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-[0.72rem] font-bold text-primary-700">
                  {unavailable.length}
                </span>
              </div>
              <div className="flex flex-col gap-4">
                {unavailable.map((view) => (
                  <UnavailableFavoriteCard key={view.property.id} view={view} />
                ))}
              </div>
            </section>
          )}

          <p className="rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/50">
            Astuce : les favoris sont rattachés à votre compte locataire et conservés localement
            dans ce navigateur (démonstration). Un logement qui n’est plus disponible ne peut plus
            être ajouté aux favoris.
          </p>
        </>
      )}
    </div>
  );
}
