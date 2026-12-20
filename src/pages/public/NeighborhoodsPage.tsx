import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, MapPin, Search, SearchX } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { NeighborhoodCard } from '@/components/property/NeighborhoodCard';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';

export function NeighborhoodsPage() {
  const neighborhoodsQuery = useNeighborhoods();
  const [query, setQuery] = useState('');
  const [popularOnly, setPopularOnly] = useState(false);

  const neighborhoods = neighborhoodsQuery.data ?? [];
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return neighborhoods.filter((item) => {
      if (popularOnly && !item.is_popular) return false;
      if (!needle) return true;
      return [item.name, item.commune, item.description, ...item.highlights]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [neighborhoods, query, popularOnly]);

  const totalAvailable = neighborhoods.reduce((sum, item) => sum + item.available_properties, 0);
  const popularCount = neighborhoods.filter((item) => item.is_popular).length;

  return (
    <div className="bg-background pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-950 py-14 text-white sm:py-18">
        <div
          className="pointer-events-none absolute -right-22 -top-24 size-96 rounded-full bg-secondary-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-accent-500/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <nav className="flex items-center gap-2 text-[0.78rem] text-primary-100/55" aria-label="Fil d’Ariane">
            <Link to="/" className="transition-colors hover:text-white">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-accent-300">Quartiers</span>
          </nav>
          <div className="mt-7 grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent-300">
                <span className="h-px w-6 bg-accent-400" aria-hidden="true" />
                Vivre à Brazzaville
              </p>
              <h1 className="mt-4 max-w-2xl font-display text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.015em] text-white sm:text-5xl">
                Dix quartiers, mille façons de se sentir chez soi.
              </h1>
              <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-primary-100/70">
                Du centre historique de Poto-Poto aux rives du fleuve à Mpila, découvrez l’identité
                de chaque quartier, ses atouts du quotidien et les logements vérifiés qui y sont
                disponibles.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-3">
              {[
                { label: 'Quartiers', value: neighborhoods.length || '…' },
                { label: 'Logements disponibles', value: neighborhoodsQuery.isLoading ? '…' : totalAvailable },
                { label: 'Quartiers populaires', value: neighborhoodsQuery.isLoading ? '…' : popularCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-4 backdrop-blur-sm"
                >
                  <dt className="text-[0.68rem] font-medium uppercase leading-snug tracking-[0.1em] text-primary-100/55">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-[1.8rem] font-semibold leading-none text-white">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <Container className="relative -mt-7">
        <div className="flex flex-col gap-3 rounded-2xl border border-primary-900/8 bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <Input
            containerClassName="w-full sm:max-w-sm"
            aria-label="Rechercher un quartier"
            placeholder="Rechercher un quartier, une commune, un atout…"
            leftIcon={<Search className="size-4" aria-hidden="true" />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPopularOnly(false)}
              aria-pressed={!popularOnly}
              className={`rounded-full px-4 py-2 text-[0.8rem] font-semibold transition-colors ${
                !popularOnly
                  ? 'bg-primary-800 text-white'
                  : 'border border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25'
              }`}
            >
              Tous les quartiers
            </button>
            <button
              type="button"
              onClick={() => setPopularOnly(true)}
              aria-pressed={popularOnly}
              className={`rounded-full px-4 py-2 text-[0.8rem] font-semibold transition-colors ${
                popularOnly
                  ? 'bg-primary-800 text-white'
                  : 'border border-primary-900/10 bg-white text-primary-900/70 hover:border-primary-900/25'
              }`}
            >
              Les plus recherchés
            </button>
          </div>
        </div>
      </Container>

      <Container className="mt-8">
        {neighborhoodsQuery.isError ? (
          <ErrorState
            title="Impossible de charger les quartiers"
            message="Une erreur est survenue lors de la récupération des quartiers de démonstration."
            onRetry={() => void neighborhoodsQuery.refetch()}
          />
        ) : neighborhoodsQuery.isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white">
                <div className="skeleton aspect-[16/10] w-full" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-6 w-1/2 rounded-lg" />
                  <div className="skeleton h-3.5 w-full rounded-full" />
                  <div className="skeleton h-3.5 w-4/5 rounded-full" />
                  <div className="skeleton h-10 w-full rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Aucun quartier ne correspond à votre recherche"
            description="Essayez un autre nom de quartier ou affichez tous les quartiers de Brazzaville."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPopularOnly(false);
                }}
                className="rounded-xl bg-primary-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
              >
                Afficher tous les quartiers
              </button>
            }
          />
        ) : (
          <>
            <p className="mb-5 flex items-center gap-2 text-sm text-ink/55">
              <MapPin className="size-4 text-secondary-600" aria-hidden="true" />
              {filtered.length} quartier{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
              {query.trim() ? ` pour « ${query.trim()} »` : ''}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((neighborhood) => (
                <NeighborhoodCard key={neighborhood.id} neighborhood={neighborhood} />
              ))}
            </div>
          </>
        )}

        <div className="mt-8 flex items-start gap-2.5 rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3.5 text-[0.8rem] leading-relaxed text-ink/55">
          <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
          <p>
            Les photographies de quartiers proviennent de Wikimedia Commons et sont illustratives ;
            leurs auteurs et licences sont crédités sur la page{' '}
            <Link to="/about#credits" className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
              À propos — Crédits
            </Link>
            . Les descriptions et statistiques relèvent de la démonstration.
          </p>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-primary-900 px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-300">
              Prêt à explorer ?
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Trouvez le logement idéal dans votre quartier.
            </h2>
          </div>
          <ButtonLink
            to="/properties"
            variant="accent"
            size="lg"
            rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            className="shrink-0"
          >
            Voir les logements
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
