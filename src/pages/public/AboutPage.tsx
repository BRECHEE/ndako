import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import {
  CITY_IMAGES,
  EDITORIAL_IMAGES,
  NEIGHBORHOOD_IMAGES,
  PLATFORM_RULES,
} from '@/data';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Confiance vérifiée',
    description:
      'Chaque annonce est examinée par un administrateur avant publication. Les logements loués, indisponibles ou archivés quittent immédiatement le catalogue.',
  },
  {
    icon: HeartHandshake,
    title: 'Ancrage local',
    description:
      'Dix quartiers de Brazzaville, des loyers en francs CFA et des agents qui connaissent le terrain, les commodités et le quotidien de chaque commune.',
  },
  {
    icon: Sparkles,
    title: 'Expérience soignée',
    description:
      'Une recherche claire, des fiches complètes, des favoris persistants et un suivi de visites lisible : louer ne devrait jamais être un parcours d’obstacles.',
  },
  {
    icon: Lock,
    title: 'Vie privée respectée',
    description:
      'Les coordonnées des propriétaires ne figurent jamais dans les fiches publiques. Elles restent réservées à l’agent en charge et à l’administration.',
  },
];

const PROFILES = [
  {
    icon: UserRound,
    title: 'Locataires',
    description:
      'Explorez librement le catalogue sans compte, puis créez votre espace pour enregistrer vos favoris, demander une visite et suivre chaque rendez-vous.',
    to: '/properties',
    cta: 'Explorer le catalogue',
  },
  {
    icon: Building2,
    title: 'Agents partenaires',
    description:
      'Publiez des annonces complètes, soumettez-les à validation, gérez leur disponibilité et accompagnez vos locataires jusqu’à la visite.',
    to: '/login',
    cta: 'Espace agent (démo)',
  },
  {
    icon: Compass,
    title: 'Administrateurs',
    description:
      'Valident les nouvelles annonces, arbitrent les rejets, modèrent les comptes, enrichissent les quartiers et consultent le journal d’activité.',
    to: '/login',
    cta: 'Espace admin (démo)',
  },
];

const CREDITS_CITY = [
  { key: 'Corniche de Brazzaville', ...CITY_IMAGES.corniche },
  { key: 'Boulevard du Plateau', ...CITY_IMAGES.aerial },
];

export function AboutPage() {
  const neighborhoodCredits = Object.entries(NEIGHBORHOOD_IMAGES).map(([key, value]) => ({
    key: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, '-'),
    ...value,
  }));

  return (
    <div className="bg-background pb-20">
      {/* Hero éditorial */}
      <section className="overflow-hidden bg-white pb-14 pt-10 sm:pb-20 sm:pt-14">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="eyebrow">À propos de Ndako</p>
              <h1 className="mt-4 font-display text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.015em] text-primary-900 sm:text-[3.1rem]">
                La location à Brazzaville, réinventée avec exigence.
              </h1>
              <p className="mt-5 text-[1.02rem] leading-relaxed text-ink/65">
                <strong className="font-semibold text-primary-900">Ndako</strong> signifie « maison »
                en lingala. Nous avons imaginé une plateforme qui rend la recherche d’un logement
                plus lisible, plus sereine et plus digne de confiance — pour les locataires, les
                agents et les propriétaires de la capitale.
              </p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/60">
                Notre parti pris est simple : aucune annonce n’est publiée sans l’aval d’un
                administrateur, chaque décision importante est tracée et les données personnelles
                des propriétaires restent strictement privées.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink
                  to="/properties"
                  size="lg"
                  rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
                >
                  Découvrir les logements
                </ButtonLink>
                <ButtonLink to="/contact" variant="outline" size="lg">
                  Nous écrire
                </ButtonLink>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg pb-12 pl-8 lg:mx-0 lg:ml-auto">
              <div className="aspect-[4/5] overflow-hidden rounded-[2.2rem] bg-primary-100 shadow-card">
                <img
                  src={EDITORIAL_IMAGES.aboutLiving}
                  alt="Séjour contemporain et lumineux — photographie d’illustration"
                  className="size-full object-cover"
                />
              </div>
              <div className="absolute bottom-0 left-0 w-48 overflow-hidden rounded-2xl border-4 border-white bg-primary-100 shadow-float sm:w-56">
                <img
                  src={CITY_IMAGES.corniche.url}
                  alt="Corniche de Brazzaville au bord du fleuve Congo"
                  className="aspect-[4/3] w-full object-cover"
                />
                <p className="bg-white px-2.5 py-1.5 text-[0.62rem] leading-snug text-ink/50">
                  Corniche de Brazzaville — {CITY_IMAGES.corniche.credit}
                </p>
              </div>
              <div className="absolute right-0 top-6 rounded-2xl bg-primary-800 px-4 py-3 text-white shadow-float sm:right-[-0.75rem]">
                <p className="font-display text-2xl font-semibold leading-none text-accent-400">10</p>
                <p className="mt-1 text-[0.72rem] font-medium text-primary-50/85">
                  quartiers couverts
                  <br />à Brazzaville
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Chiffres */}
      <section className="border-y border-primary-900/6 bg-primary-950 py-9 text-white">
        <Container>
          <dl className="grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
            {[
              { value: '100 %', label: 'Annonces validées par un administrateur' },
              { value: '< 24 h', label: 'Délai indicatif de validation' },
              { value: '5', label: 'Types de logements couverts' },
              { value: '0', label: 'Coordonnée propriétaire publiée' },
            ].map((item) => (
              <div key={item.label}>
                <dt className="order-2 mx-auto mt-1.5 max-w-[12rem] text-[0.78rem] leading-snug text-primary-100/60">
                  {item.label}
                </dt>
                <dd className="font-display text-[2rem] font-semibold text-accent-300 sm:text-[2.4rem]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Mission / valeurs */}
      <section className="py-16 lg:py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Ce qui nous guide</p>
            <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
              Une plateforme pensée pour la confiance
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
              Le marché locatif de Brazzaville mérite des outils à la hauteur de ses habitants.
              Ndako s’appuie sur quatre principes non négociables.
            </p>
          </div>

          <div className="mt-11 grid gap-5 sm:grid-cols-2">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <article
                  key={value.title}
                  className="rounded-3xl border border-primary-900/8 bg-white p-6 shadow-[0_1px_2px_rgba(18,60,50,0.04),0_14px_34px_-26px_rgba(18,60,50,0.25)] sm:p-7"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary-50 text-primary-800">
                    <Icon className="size-[1.35rem]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-primary-900">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-ink/62">{value.description}</p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Règles de gouvernance */}
      <section className="border-y border-primary-900/6 bg-white py-16 lg:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="eyebrow">Règles de gouvernance</p>
              <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
                Cinq engagements inscrits dans notre fonctionnement.
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
                Ces règles structurent les espaces agent et administrateur de la plateforme. Elles
                sont appliquées par les services et vérifiables dans le journal d’activité.
              </p>
              <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-secondary-100 bg-secondary-50/60 px-4 py-3.5 text-[0.82rem] leading-relaxed text-secondary-900">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                <p>
                  Même un administrateur ne peut pas valider une annonce dont il serait l’auteur :
                  la séparation des rôles est systématique.
                </p>
              </div>
            </div>

            <ol className="flex flex-col gap-4">
              {PLATFORM_RULES.map((rule, index) => (
                <li
                  key={rule.title}
                  className="flex gap-4 rounded-3xl border border-primary-900/8 bg-background/60 p-5 sm:p-6"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 font-display text-lg font-semibold text-accent-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-primary-900">{rule.title}</h3>
                    <p className="mt-1.5 text-[0.9rem] leading-relaxed text-ink/62">{rule.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Trois publics */}
      <section className="py-16 lg:py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Un écosystème complet</p>
            <h2 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
              Trois espaces, une même exigence
            </h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {PROFILES.map((profile) => {
              const Icon = profile.icon;
              return (
                <article
                  key={profile.title}
                  className="flex flex-col rounded-3xl border border-primary-900/8 bg-white p-6 shadow-soft sm:p-7"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                    <Icon className="size-[1.35rem]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-primary-900">
                    {profile.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[0.92rem] leading-relaxed text-ink/62">
                    {profile.description}
                  </p>
                  <Link
                    to={profile.to}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary-700 transition-colors hover:text-secondary-800"
                  >
                    {profile.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Transparence démo */}
          <div className="mt-10 flex flex-col gap-5 rounded-3xl border border-accent-200 bg-accent-50/70 p-6 sm:flex-row sm:items-start sm:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-accent-700 shadow-sm">
              <Info className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-primary-900">
                Une démonstration transparente
              </h2>
              <p className="mt-2 max-w-3xl text-[0.92rem] leading-relaxed text-ink/68">
                Cette application est une <strong>version de démonstration</strong>. Les annonces,
                prix, quartiers décrits, comptes, visites et statistiques sont fictifs et servent
                uniquement à illustrer les parcours. L’authentification est simulée dans le
                navigateur : elle n’offre aucune sécurité réelle et ne doit pas être utilisée avec
                de véritables données personnelles. Aucun paiement ni aucune transaction réelle
                n’est effectué.
              </p>
              <ul className="mt-4 grid gap-2 text-[0.86rem] text-ink/68 sm:grid-cols-2">
                {[
                  'Comptes de démonstration avec mot de passe fictif',
                  'Données enregistrées localement dans votre navigateur',
                  'Architecture prête pour une API REST Laravel / MySQL',
                  'Réinitialisation complète possible depuis l’espace admin',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Crédits */}
      <section id="credits" className="scroll-mt-24 border-t border-primary-900/6 bg-white py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="eyebrow">Crédits & licences</p>
              <h2 className="mt-3 text-3xl font-semibold text-primary-900">Photographies</h2>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-ink/60">
                Les photographies d’ambiance et d’illustration de logements proviennent d’
                <a
                  href="https://unsplash.com/license"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-secondary-700 underline-offset-2 hover:underline"
                >
                  Unsplash
                </a>{' '}
                et sont utilisées conformément à sa licence. Les vues de Brazzaville et des
                quartiers proviennent de Wikimedia Commons ; elles sont illustratives et ne
                représentent pas nécessairement les logements annoncés.
              </p>
              <p className="mt-3 flex items-start gap-2 text-[0.8rem] leading-relaxed text-ink/50">
                <Users className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Auteurs et licences des photographies de quartiers et de la ville :
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-primary-900/8">
              <table className="w-full text-left text-[0.82rem]">
                <thead className="bg-primary-50/70 text-[0.7rem] uppercase tracking-wider text-ink/50">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Sujet
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Auteur · Licence
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-white text-ink/65">
                  {[...neighborhoodCredits, ...CREDITS_CITY].map((item, index) => (
                    <tr key={`${item.key}-${index}`}>
                      <td className="px-4 py-2.5 font-medium capitalize text-primary-900">{item.key}</td>
                      <td className="px-4 py-2.5">{item.credit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="pt-16">
        <Container>
          <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-primary-900 px-6 py-9 text-white sm:flex-row sm:items-center sm:px-10">
            <div className="flex items-start gap-4">
              <span className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-accent-300 sm:grid">
                <CalendarCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-300">
                  Commencez dès maintenant
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                  Votre prochain chez-vous vous attend peut-être déjà.
                </h2>
              </div>
            </div>
            <ButtonLink
              to="/properties"
              variant="accent"
              size="lg"
              rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              className="shrink-0"
            >
              Parcourir les annonces
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  );
}
