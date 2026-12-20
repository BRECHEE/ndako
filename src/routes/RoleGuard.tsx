import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { Logo } from '@/components/common/Logo';
import { FullScreenLoader } from '@/components/common/Spinner';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME, ROLE_LABELS } from '@/utils/labels';
import type { UserRole } from '@/types/user';

interface RoleGuardProps {
  allowed: UserRole[];
}

/**
 * Contrôle d'accès par rôle : affiche un écran « Accès refusé » explicite
 * (avec un lien vers l'espace correspondant au rôle) plutôt qu'une simple redirection.
 */
export function RoleGuard({ allowed }: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullScreenLoader label="Vérification de vos droits d’accès…" />;
  }

  if (!user) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (!allowed.includes(user.role)) {
    const home = ROLE_HOME[user.role];
    const allowedLabels = allowed.map((role) => ROLE_LABELS[role]).join(' ou ');
    return (
      <div className="flex min-h-dvh flex-col bg-background">
        <DemoBanner />
        <header className="border-b border-primary-900/8 bg-white/85 backdrop-blur-xl">
          <Container className="flex h-16 items-center justify-between gap-4">
            <Link to="/" className="rounded-xl" aria-label="Ndako — accueil">
              <Logo />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-primary-50 hover:text-primary-900"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Accueil public
            </Link>
          </Container>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg animate-fade-up rounded-3xl border border-primary-900/8 bg-white p-6 text-center shadow-card sm:p-9">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-700">
              <ShieldAlert className="size-7" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-5 justify-center">Accès refusé</p>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-primary-900">
              Cet espace est réservé aux comptes {allowedLabels.toLowerCase()}.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
              Vous êtes connecté(e) avec le compte{' '}
              <strong className="font-semibold text-primary-900">
                {user.first_name} {user.last_name}
              </strong>{' '}
              ({ROLE_LABELS[user.role]}). Votre rôle ne vous donne pas accès à la page demandée.
              Utilisez votre propre espace de travail ou revenez à l’accueil.
            </p>

            <div className="mt-6 rounded-2xl border border-primary-900/8 bg-primary-50/50 px-4 py-3 text-left text-[0.8rem] leading-relaxed text-ink/60">
              <p>
                <span className="font-semibold text-primary-900">Espace autorisé pour votre rôle :</span>{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.76rem] text-primary-900">
                  {home}
                </code>
              </p>
              <p className="mt-1.5">
                Pour tester un autre rôle dans cette démonstration, déconnectez-vous puis utilisez
                la connexion rapide de la page de connexion.
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
              <ButtonLink to="/" variant="outline" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
                Retour à l’accueil
              </ButtonLink>
              <ButtonLink to={home} leftIcon={<LayoutDashboard className="size-4" aria-hidden="true" />}>
                Aller dans mon espace
              </ButtonLink>
            </div>
          </div>
        </main>

        <footer className="px-4 pb-6 text-center text-[0.72rem] text-ink/45">
          Ndako · Démonstration — authentification simulée, aucune sécurité réelle.
        </footer>
      </div>
    );
  }

  return <Outlet />;
}
