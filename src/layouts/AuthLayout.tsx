import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { EDITORIAL_IMAGES } from '@/data';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Des annonces vérifiées',
    text: 'Chaque logement est contrôlé par notre équipe avant sa mise en ligne.',
  },
  {
    icon: Heart,
    title: 'Favoris et visites réunis',
    text: 'Enregistrez vos coups de cœur et suivez vos demandes de visite au même endroit.',
  },
  {
    icon: Sparkles,
    title: 'Une démonstration transparente',
    text: 'Aucune donnée réelle, aucun paiement : explorez librement.',
  },
];

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.05fr_1fr]">
      {/* Panneau visuel (bureau) */}
      <aside className="relative hidden overflow-hidden bg-primary-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <img
          src={EDITORIAL_IMAGES.authSide}
          alt="Villa contemporaine avec piscine à Brazzaville — photographie d’illustration"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-primary-950/90 via-primary-950/55 to-primary-950/95"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary-950/70 to-transparent"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between">
          <Link to="/" className="inline-flex rounded-xl" aria-label="Ndako — accueil">
            <Logo variant="light" showTagline />
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold text-white/85 backdrop-blur">
            Démonstration
          </span>
        </div>

        <div className="relative max-w-lg">
          <p className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.2em] text-accent-300">
            <span className="h-px w-7 bg-accent-400" aria-hidden="true" />
            Location à Brazzaville
          </p>
          <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-white xl:text-[2.85rem]">
            Votre prochain chez-vous commence ici.
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-primary-100/75">
            Chambres, studios, appartements, maisons et villas : trouvez un logement à votre image,
            quartier par quartier, dans la capitale.
          </p>

          <ul className="mt-9 space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-accent-300 backdrop-blur">
                    <Icon className="size-[1.1rem]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{item.title}</span>
                    <span className="mt-0.5 block text-[0.82rem] leading-relaxed text-primary-100/65">
                      {item.text}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-[0.7rem] text-primary-100/45">
          Photographie d’illustration — Unsplash · Comptes fictifs de démonstration
        </p>
      </aside>

      {/* Formulaire */}
      <div className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-4 py-5 sm:px-8 lg:px-10">
          <Link to="/" className="rounded-xl lg:hidden" aria-label="Ndako — accueil">
            <Logo />
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-primary-50 hover:text-primary-900"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour à l’accueil
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8 lg:px-10">
          <div className="w-full max-w-md animate-fade-up">
            <Outlet />
          </div>
        </div>

        <div className="space-y-2 px-4 pb-6 text-center text-[0.72rem] leading-relaxed text-ink/45 sm:px-8">
          <p>Authentification simulée à des fins de démonstration — aucune sécurité réelle.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <Link
              to="/privacy"
              className="font-medium text-ink/60 underline-offset-2 transition-colors hover:text-primary-800 hover:underline"
            >
              Politique de confidentialité
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/cookies"
              className="font-medium text-ink/60 underline-offset-2 transition-colors hover:text-primary-800 hover:underline"
            >
              Politique de cookies
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
