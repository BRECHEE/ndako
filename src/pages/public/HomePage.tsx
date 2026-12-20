import { Link } from 'react-router-dom';
import { ArrowRight, Lock, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { PropertySearch } from '@/components/property/PropertySearch';
import { PropertyTypeCard } from '@/components/property/PropertyTypeCard';
import { NeighborhoodCard } from '@/components/property/NeighborhoodCard';
import { EDITORIAL_IMAGES } from '@/data/media';
import { demoIndicators } from '@/data/statistics';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { usePublicProperties } from '@/hooks/useProperties';
import { PROPERTY_TYPES, type PropertyType } from '@/types/property';
import { HOME_TYPE_IMAGES, HOW_IT_WORKS_STEPS, HOME_ADVANTAGES } from './homeContent';

const TYPE_IMAGES: Record<PropertyType, string> = HOME_TYPE_IMAGES;

export function HomePage() {
  const propertiesQuery = usePublicProperties({ per_page: 50, sort: 'newest' });
  const neighborhoodsQuery = useNeighborhoods();

  const allPublic = propertiesQuery.data?.data ?? [];
  const recent = allPublic.slice(0, 6);
  const neighborhoods = neighborhoodsQuery.data ?? [];
  const popularNeighborhoods = (() => {
    const popular = neighborhoods.filter((item) => item.is_popular);
    return (popular.length > 0 ? popular : neighborhoods).slice(0, 4);
  })();

  const typeCounts = PROPERTY_TYPES.reduce<Record<PropertyType, number>>(
    (acc, type) => {
      acc[type] = allPublic.filter((item) => item.property_type === type).length;
      return acc;
    },
    { chambre: 0, studio: 0, appartement: 0, maison: 0, villa: 0 },
  );

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden bg-primary-950">
        <img
          src={EDITORIAL_IMAGES.hero}
          alt="Villa contemporaine éclairée au crépuscule avec piscine — photographie d’illustration"
          className="absolute inset-0 size-full object-cover object-center"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-950/80 to-primary-950/25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-primary-950/85 via-transparent to-primary-950/40"
          aria-hidden="true"
        />

        <Container className="relative pb-40 pt-14 sm:pt-18 lg:pb-48 lg:pt-24">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[0.72rem] font-semibold text-white/90 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden="true" />
              Location de logements à Brazzaville
              <span className="text-white/35">·</span>
              <span className="text-accent-300">Démonstration</span>
            </span>

            <h1 className="mt-6 font-display text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.9rem] xl:text-[4.35rem]">
              Trouvez votre prochain <span className="text-accent-300">chez-vous</span> à Brazzaville.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-50/80 sm:text-[1.06rem]">
              Chambres, studios, appartements, maisons et villas vérifiés par notre équipe :
              explorez les quartiers de la capitale et trouvez le logement qui vous ressemble.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink
                to="/properties"
                variant="accent"
                size="lg"
                rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              >
                Explorer les logements
              </ButtonLink>
              <a
                href="#fonctionnement"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 text-[0.95rem] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/12"
              >
                Comment ça marche
              </a>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/12 pt-6">
              <div>
                <dt className="text-[0.72rem] font-medium uppercase tracking-[0.14em] text-white/50">
                  Logements vérifiés
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-white">
                  {propertiesQuery.isLoading ? '…' : propertiesQuery.data?.meta.total ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-[0.72rem] font-medium uppercase tracking-[0.14em] text-white/50">
                  Quartiers couverts
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-white">
                  {neighborhoodsQuery.isLoading ? '…' : neighborhoods.length}
                </dd>
              </div>
              <div>
                <dt className="text-[0.72rem] font-medium uppercase tracking-[0.14em] text-white/50">
                  Réponse aux demandes
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-white">
                  &lt; {demoIndicators.averageResponseHours} h
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>

      {/* ====================== BARRE DE RECHERCHE ======================= */}
      <div className="relative z-20 -mt-28 lg:-mt-24">
        <Container>
          <PropertySearch />
        </Container>
      </div>

      {/* ===================== ANNONCES RÉCENTES ========================= */}
      <section className="py-16 lg:py-24">
        <Container>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Sélection Ndako</p>
              <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
                Dernières annonces vérifiées
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
                Des logements disponibles, contrôlés par notre équipe et prêts à être visités dans
                les quartiers de Brazzaville.
              </p>
            </div>
            <ButtonLink
              to="/properties"
              variant="outline"
              rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              className="hidden shrink-0 sm:inline-flex"
            >
              Voir tous les logements
            </ButtonLink>
          </div>

          {propertiesQuery.isError ? (
            <ErrorState
              className="mt-10"
              title="Impossible de charger les annonces"
              message="Une erreur est survenue lors de la récupération du catalogue de démonstration."
              onRetry={() => void propertiesQuery.refetch()}
            />
          ) : propertiesQuery.isLoading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <PropertyCardSkeleton key={index} />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
              className="mt-10"
              icon={Search}
              title="Aucune annonce publiée pour le moment"
              description="Le catalogue public est vide dans cette démonstration. Réinitialisez les données depuis l’espace administrateur."
            />
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  eager={index < 3}
                  neighborhoodName={
                    neighborhoods.find((item) => item.id === property.neighborhood_id)?.name
                  }
                />
              ))}
            </div>
          )}

          <div className="mt-8 flex justify-center sm:hidden">
            <ButtonLink
              to="/properties"
              variant="primary"
              fullWidth
              rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            >
              Voir tous les logements
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* ====================== TYPES DE LOGEMENTS ======================= */}
      <section className="border-y border-primary-900/6 bg-white py-16 lg:py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-secondary-600">
              <span className="h-px w-6 bg-accent-500" aria-hidden="true" />
              Explorer par type
              <span className="h-px w-6 bg-accent-500" aria-hidden="true" />
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
              Un logement pour chaque étape de vie
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
              De la chambre étudiante à la villa familiale, parcourez le catalogue par type de bien.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {PROPERTY_TYPES.map((type) => (
              <PropertyTypeCard
                key={type}
                type={type}
                count={typeCounts[type]}
                imageUrl={TYPE_IMAGES[type]}
                className={PROPERTY_TYPES.length % 2 !== 0 ? 'last:col-span-2 sm:last:col-span-1' : ''}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* ====================== QUARTIERS POPULAIRES ===================== */}
      <section className="relative overflow-hidden bg-primary-950 py-16 text-white lg:py-24">
        <div
          className="pointer-events-none absolute -left-24 top-10 size-96 rounded-full bg-secondary-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-accent-500/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent-300">
                <span className="h-px w-6 bg-accent-400" aria-hidden="true" />
                Quartiers phares
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Des quartiers qui vous ressemblent
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-primary-100/65">
                Du calme de Mpila à l’effervescence de Poto-Poto, découvrez l’esprit de chaque
                quartier de Brazzaville avant de choisir.
              </p>
            </div>
            <Link
              to="/neighborhoods"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-accent-300 transition-colors hover:text-accent-200"
            >
              Tous les quartiers
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {neighborhoodsQuery.isLoading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton aspect-[4/5] rounded-3xl bg-white/10" />
              ))}
            </div>
          ) : neighborhoodsQuery.isError ? (
            <ErrorState
              className="mt-10 border-white/10 bg-white/5 text-white"
              title="Quartiers indisponibles"
              message="Impossible de charger les quartiers pour le moment."
              onRetry={() => void neighborhoodsQuery.refetch()}
            />
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popularNeighborhoods.map((neighborhood) => (
                <NeighborhoodCard key={neighborhood.id} neighborhood={neighborhood} variant="compact" />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* ======================= COMMENT ÇA MARCHE ======================= */}
      <section id="fonctionnement" className="scroll-mt-24 py-16 lg:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <div className="relative mx-auto w-full max-w-lg lg:mx-0">
              <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-primary-100 shadow-card">
                <img
                  src={EDITORIAL_IMAGES.howItWorks}
                  alt="Villa contemporaine avec piscine à Brazzaville — photographie d’illustration"
                  loading="lazy"
                  className="size-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 left-4 right-4 flex items-center gap-3.5 rounded-2xl border border-white/60 bg-white/95 p-4 shadow-float backdrop-blur sm:left-auto sm:right-[-1.25rem] sm:w-72">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-primary-900">Annonces contrôlées</p>
                  <p className="text-[0.76rem] leading-snug text-ink/55">
                    Validation humaine avant toute publication.
                  </p>
                </div>
              </div>
              <div className="absolute -left-3 -top-3 hidden size-24 rounded-2xl border border-accent-400/40 bg-accent-50/70 sm:block" aria-hidden="true">
                <Sparkles className="absolute right-3 top-3 size-6 text-accent-500" />
              </div>
            </div>

            <div>
              <p className="eyebrow">Comment ça marche</p>
              <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
                Votre logement en quatre étapes simples
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
                De la première recherche à la remise des clés, Ndako vous accompagne sans mauvaise
                surprise.
              </p>

              <ol className="mt-8 flex flex-col gap-5">
                {HOW_IT_WORKS_STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 font-display text-lg font-semibold text-accent-400">
                        {index + 1}
                      </span>
                      {index < HOW_IT_WORKS_STEPS.length - 1 && (
                        <span className="mt-2 w-px flex-1 bg-primary-900/10" aria-hidden="true" />
                      )}
                    </div>
                    <div className="pb-1">
                      <h3 className="font-display text-lg font-semibold text-primary-900">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink/60">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <ButtonLink
                to="/properties"
                className="mt-8"
                rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              >
                Commencer ma recherche
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* ============================ AVANTAGES ========================== */}
      <section className="border-y border-primary-900/6 bg-white py-16 lg:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="eyebrow">Pourquoi Ndako</p>
              <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
                La location à Brazzaville, en toute clarté.
              </h2>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-ink/60">
                Nous avons repensé la recherche de logement pour qu’elle soit simple, transparente
                et digne de confiance — pour les locataires comme pour les propriétaires.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {HOME_ADVANTAGES.map((advantage) => {
                  const Icon = advantage.icon;
                  return (
                    <div key={advantage.title} className="flex gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-sans text-[0.95rem] font-semibold text-primary-900">
                          {advantage.title}
                        </h3>
                        <p className="mt-1 text-[0.84rem] leading-relaxed text-ink/60">
                          {advantage.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md pb-10 pl-10 lg:mx-0 lg:ml-auto">
              <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-primary-100 shadow-card">
                <img
                  src={EDITORIAL_IMAGES.advantageExterior}
                  alt="Maison contemporaine aux grandes baies vitrées — photographie d’illustration"
                  loading="lazy"
                  className="size-full object-cover"
                />
              </div>
              <div className="absolute bottom-0 left-0 w-44 overflow-hidden rounded-2xl border-4 border-white bg-primary-100 shadow-float sm:w-52">
                <img
                  src={EDITORIAL_IMAGES.advantageInterior}
                  alt="Séjour lumineux et élégant — photographie d’illustration"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute right-0 top-6 rounded-2xl bg-primary-800 px-4 py-3 text-white shadow-float sm:right-[-1rem]">
                <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-wider text-accent-300">
                  <Lock className="size-3.5" aria-hidden="true" />
                  Données privées
                </p>
                <p className="mt-1 max-w-[10.5rem] text-[0.78rem] leading-snug text-primary-50/85">
                  Les coordonnées des propriétaires ne sont jamais publiées.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="py-16 lg:py-24">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-primary-900 px-6 py-12 text-white shadow-card sm:px-12 lg:px-16 lg:py-16">
            <img
              src={EDITORIAL_IMAGES.ctaVilla}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 -z-10 size-full object-cover object-right opacity-45"
            />
            <div
              className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-950 via-primary-950/90 to-primary-950/35"
              aria-hidden="true"
            />
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent-300">
                <span className="h-px w-6 bg-accent-400" aria-hidden="true" />
                Prêt à trouver votre chez-vous ?
              </p>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Parlons de votre prochain logement.
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-primary-100/75">
                Parcourez les annonces disponibles, enregistrez vos favoris et planifiez vos visites
                avec des agents qui connaissent chaque quartier de Brazzaville.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink
                  to="/properties"
                  variant="accent"
                  size="lg"
                  rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
                >
                  Explorer le catalogue
                </ButtonLink>
                <ButtonLink
                  to="/contact"
                  size="lg"
                  className="border border-white/20 bg-white/10 text-white shadow-none backdrop-blur-sm hover:bg-white/20"
                >
                  Nous contacter
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
