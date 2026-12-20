import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, Compass, Home, MapPin } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { PHOTOS } from '@/data/media';

const SUGGESTIONS = [
  {
    to: '/properties',
    icon: Building2,
    title: 'Le catalogue',
    description: 'Chambres, studios, appartements, maisons et villas vérifiés.',
  },
  {
    to: '/neighborhoods',
    icon: MapPin,
    title: 'Les quartiers',
    description: 'Découvrez les dix quartiers couverts à Brazzaville.',
  },
  {
    to: '/contact',
    icon: Compass,
    title: 'Nous contacter',
    description: 'Une question ou une annonce à signaler ? Écrivez-nous.',
  },
];

export function NotFoundPage() {
  return (
    <div className="bg-background py-16 sm:py-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div>
            <p className="eyebrow">Erreur 404</p>
            <p className="mt-4 font-display text-[5.5rem] font-semibold leading-none tracking-[-0.04em] text-primary-900 sm:text-[7rem]">
              4<span className="text-accent-500">0</span>4
            </p>
            <h1 className="mt-4 max-w-xl font-display text-3xl font-semibold leading-tight text-primary-900 sm:text-[2.6rem]">
              Cette page a emménagé ailleurs.
            </h1>
            <p className="mt-4 max-w-lg text-[0.98rem] leading-relaxed text-ink/60">
              L’adresse demandée n’existe pas ou a été déplacée. Pas d’inquiétude : votre prochain
              chez-vous se trouve probablement dans notre catalogue.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/" size="lg" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
                Retour à l’accueil
              </ButtonLink>
              <ButtonLink to="/properties" variant="outline" size="lg">
                Voir les logements
              </ButtonLink>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-primary-100 shadow-card">
              <img
                src={PHOTOS.housePorch}
                alt="Maison accueillante avec porche — photographie d’illustration"
                className="size-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 flex items-center gap-3.5 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-float backdrop-blur">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                <Home className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-primary-900">Ndako · Brazzaville</p>
                <p className="text-[0.76rem] text-ink/55">Version de démonstration — données fictives.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-4 border-t border-line pt-10 sm:grid-cols-3">
          {SUGGESTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-start gap-3.5 rounded-2xl border border-primary-900/8 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800 transition-colors group-hover:bg-primary-800 group-hover:text-accent-400">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-primary-900">{item.title}</p>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-ink/55">{item.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
