import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, MapPin, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Modal } from '@/components/common/Modal';
import { Pagination } from '@/components/common/Pagination';
import { Select } from '@/components/common/Select';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { PropertyFiltersPanel } from '@/components/property/PropertyFiltersPanel';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { usePublicProperties } from '@/hooks/useProperties';
import {
  countActiveFilters,
  parsePropertyFilters,
  PROPERTY_SORT_LABELS,
  serializePropertyFilters,
  toServiceFilters,
  type PropertyFilterState,
} from '@/utils/propertyFilters';
import { PROPERTY_TYPE_LABELS } from '@/utils/labels';
import type { PropertySort } from '@/types/property';

const SORT_OPTIONS = (Object.keys(PROPERTY_SORT_LABELS) as PropertySort[]).map((value) => ({
  value,
  label: PROPERTY_SORT_LABELS[value],
}));

export function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parsePropertyFilters(searchParams), [searchParams]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.q);
  const resultsRef = useRef<HTMLDivElement>(null);

  const neighborhoodsQuery = useNeighborhoods();
  const neighborhoods = neighborhoodsQuery.data ?? [];
  const serviceFilters = useMemo(() => toServiceFilters(filters), [filters]);
  const propertiesQuery = usePublicProperties(serviceFilters);

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  const updateFilters = (patch: Partial<PropertyFilterState>, options: { scroll?: boolean } = {}) => {
    const next: PropertyFilterState = {
      ...filters,
      ...patch,
      page: patch.page ?? 1,
    };
    setSearchParams(serializePropertyFilters(next), { replace: true });
    if (options.scroll) {
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  // Recherche texte différée pour éviter une requête à chaque frappe.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === filters.q.trim()) return;
    const timer = window.setTimeout(() => {
      updateFilters({ q: searchInput });
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeCount = countActiveFilters(filters);
  const results = propertiesQuery.data?.data ?? [];
  const meta = propertiesQuery.data?.meta;
  const neighborhoodName = (id: string) => neighborhoods.find((item) => item.id === id)?.name;

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (filters.type !== 'all') {
    activeChips.push({
      label: PROPERTY_TYPE_LABELS[filters.type],
      onRemove: () => updateFilters({ type: 'all' }),
    });
  }
  if (filters.neighborhood !== 'all') {
    activeChips.push({
      label: neighborhoodName(filters.neighborhood) ?? filters.neighborhood,
      onRemove: () => updateFilters({ neighborhood: 'all' }),
    });
  }
  if (filters.bedrooms) {
    activeChips.push({
      label: `${filters.bedrooms}+ chambre${filters.bedrooms > 1 ? 's' : ''}`,
      onRemove: () => updateFilters({ bedrooms: null }),
    });
  }
  if (filters.min_price) {
    activeChips.push({
      label: `Min. ${filters.min_price.toLocaleString('fr-FR')} FCFA`,
      onRemove: () => updateFilters({ min_price: null }),
    });
  }
  if (filters.max_price) {
    activeChips.push({
      label: `Max. ${filters.max_price.toLocaleString('fr-FR')} FCFA`,
      onRemove: () => updateFilters({ max_price: null }),
    });
  }
  filters.amenities.forEach((amenity) => {
    const labels = { water: 'Eau courante', electricity: 'Électricité', parking: 'Parking' };
    activeChips.push({
      label: labels[amenity],
      onRemove: () => updateFilters({ amenities: filters.amenities.filter((item) => item !== amenity) }),
    });
  });

  return (
    <div className="min-h-[60vh] bg-background pb-20">
      {/* Bandeau de page */}
      <section className="relative overflow-hidden border-b border-primary-900/6 bg-primary-950 py-12 text-white sm:py-16">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-secondary-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-accent-500/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <nav className="flex items-center gap-2 text-[0.78rem] text-primary-100/55" aria-label="Fil d’Ariane">
            <a href="/" className="transition-colors hover:text-white">
              Accueil
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-accent-300">Logements</span>
          </nav>
          <p className="mt-5 inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent-300">
            <span className="h-px w-6 bg-accent-400" aria-hidden="true" />
            Catalogue vérifié
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-semibold leading-tight text-white sm:text-[2.6rem]">
            Logements à louer à Brazzaville
          </h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-primary-100/70">
            Affinez votre recherche par quartier, type de bien, budget et équipements. Toutes les
            annonces affichées ont été validées par notre équipe et sont disponibles.
          </p>
        </Container>
      </section>

      <Container className="relative -mt-7">
        <div className="grid items-start gap-7 lg:grid-cols-[19.5rem_minmax(0,1fr)]">
          {/* Panneau de filtres (bureau) */}
          <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft lg:block">
            <PropertyFiltersPanel
              filters={{ ...filters, q: searchInput }}
              neighborhoods={neighborhoods}
              onChange={(patch) => {
                if ('q' in patch) {
                  setSearchInput(patch.q ?? '');
                  return;
                }
                updateFilters(patch);
              }}
              onReset={resetFilters}
            />
          </aside>

          {/* Résultats */}
          <div ref={resultsRef} className="min-w-0 scroll-mt-24">
            <div className="flex flex-col gap-3 rounded-2xl border border-primary-900/8 bg-white px-4 py-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-primary-900">
                    {propertiesQuery.isLoading
                      ? 'Recherche des logements…'
                      : `${meta?.total ?? 0} logement${(meta?.total ?? 0) > 1 ? 's' : ''} trouvé${(meta?.total ?? 0) > 1 ? 's' : ''}`}
                  </p>
                  <p className="text-[0.76rem] text-ink/50">
                    {filters.q.trim() ? `Pour « ${filters.q.trim()} » · ` : ''}
                    Disponibles immédiatement
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setMobileFiltersOpen(true)}
                  leftIcon={<SlidersHorizontal className="size-4" aria-hidden="true" />}
                >
                  Filtres
                  {activeCount > 0 && (
                    <span className="grid size-5 place-items-center rounded-full bg-primary-800 text-[0.66rem] font-bold text-white">
                      {activeCount}
                    </span>
                  )}
                </Button>
                <Select
                  aria-label="Trier les résultats"
                  value={filters.sort}
                  onChange={(event) => updateFilters({ sort: event.target.value as PropertySort })}
                  options={SORT_OPTIONS}
                  containerClassName="min-w-[11.5rem]"
                  className="h-10 rounded-xl bg-white py-0 text-[0.82rem]"
                />
              </div>
            </div>

            {(activeChips.length > 0 || filters.q.trim() !== '') && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[0.76rem] font-medium text-ink/50">Filtres actifs :</span>
                {filters.q.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateFilters({ q: '' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary-900/10 bg-white px-3 py-1.5 text-[0.76rem] font-medium text-primary-900 transition-colors hover:border-primary-900/25"
                  >
                    « {filters.q.trim()} »
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary-900/10 bg-white px-3 py-1.5 text-[0.76rem] font-medium text-primary-900 transition-colors hover:border-primary-900/25"
                  >
                    {chip.label}
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[0.76rem] font-semibold text-secondary-700 underline-offset-2 hover:underline"
                >
                  Tout effacer
                </button>
              </div>
            )}

            {propertiesQuery.isError ? (
              <ErrorState
                className="mt-6"
                title="Impossible de charger le catalogue"
                message="Une erreur est survenue lors de la récupération des logements. Réessayez dans quelques instants."
                onRetry={() => void propertiesQuery.refetch()}
              />
            ) : propertiesQuery.isLoading ? (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <PropertyCardSkeleton key={index} />
                ))}
              </div>
            ) : results.length === 0 ? (
              <EmptyState
                className="mt-6 bg-white"
                icon={SearchX}
                title="Aucun logement ne correspond à votre recherche"
                description="Essayez d’élargir votre budget, de retirer un équipement ou de choisir un autre quartier. De nouvelles annonces sont publiées régulièrement."
                action={
                  <Button
                    onClick={resetFilters}
                    leftIcon={<X className="size-4" aria-hidden="true" />}
                  >
                    Réinitialiser les filtres
                  </Button>
                }
              />
            ) : (
              <>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {results.map((property, index) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      eager={index < 3}
                      neighborhoodName={neighborhoodName(property.neighborhood_id)}
                    />
                  ))}
                </div>

                {meta && (
                  <Pagination
                    meta={meta}
                    className="mt-9"
                    onPageChange={(page) => updateFilters({ page }, { scroll: true })}
                  />
                )}

                <p className="mt-8 flex items-start justify-center gap-2 text-center text-[0.76rem] leading-relaxed text-ink/45">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  Version de démonstration — annonces, prix et comptes sont fictifs. Les quartiers
                  affichés sont ceux de Brazzaville.
                </p>
              </>
            )}
          </div>
        </div>
      </Container>

      {/* Filtres mobiles */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filtrer les logements"
        description="Les résultats se mettent à jour au fil de votre sélection."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={resetFilters} disabled={activeCount === 0 && !filters.q}>
              Réinitialiser
            </Button>
            <Button onClick={() => setMobileFiltersOpen(false)}>
              Voir les {meta?.total ?? 0} résultat{(meta?.total ?? 0) > 1 ? 's' : ''}
            </Button>
          </>
        }
      >
        <PropertyFiltersPanel
          hideTitle
          filters={{ ...filters, q: searchInput }}
          neighborhoods={neighborhoods}
          onChange={(patch) => {
            if ('q' in patch) {
              setSearchInput(patch.q ?? '');
              return;
            }
            updateFilters(patch);
          }}
          onReset={resetFilters}
        />
      </Modal>
    </div>
  );
}
