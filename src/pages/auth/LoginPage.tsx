import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { DEMO_LOGIN_SHORTCUTS, DEMO_PASSWORD, demoUsers } from '@/data/users';
import { getPostAuthRedirect } from '@/utils/authRedirect';
import { ROLE_LABELS } from '@/utils/labels';
import type { User, UserRole } from '@/types/user';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'L’adresse e-mail est requise.').refine(
    (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    'Adresse e-mail invalide.',
  ),
  password: z.string().min(1, 'Le mot de passe est requis.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const ROLE_ICONS: Record<UserRole, typeof UserRound> = {
  user: UserRound,
  agent: Sparkles,
  admin: ShieldCheck,
};

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  user: 'Favoris, demandes de visite et suivi personnalisé.',
  agent: 'Annonces, soumissions et rendez-vous clients.',
  admin: 'Validation des annonces, comptes et journal d’activité.',
};

export function LoginPage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: unknown } | null)?.from;

  const [showPassword, setShowPassword] = useState(false);
  const [rootError, setRootError] = useState<string | null>(null);
  const [pendingShortcut, setPendingShortcut] = useState<string | null>(null);
  const [showAllAccounts, setShowAllAccounts] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (user) {
      navigate(getPostAuthRedirect(user, from), { replace: true });
    }
  }, [user, from, navigate]);

  const busy = isSubmitting || pendingShortcut !== null;

  const completeLogin = async (loggedUser: User, successMessage: string) => {
    toast.success(successMessage, `Bienvenue ${loggedUser.first_name} !`);
    navigate(getPostAuthRedirect(loggedUser, from), { replace: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    setRootError(null);
    try {
      const loggedUser = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      await completeLogin(loggedUser, 'Connexion réussie');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La connexion a échoué.';
      setRootError(message);
    }
  });

  const handleQuickLogin = async (email: string) => {
    if (busy) return;
    setRootError(null);
    setPendingShortcut(email);
    try {
      const loggedUser = await login({ email, password: DEMO_PASSWORD });
      toast.success('Connexion de démonstration réussie', `Bienvenue ${loggedUser.first_name} !`);
      navigate(getPostAuthRedirect(loggedUser, from), { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La connexion a échoué.';
      setRootError(message);
    } finally {
      setPendingShortcut(null);
    }
  };

  const fillAccount = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
    setRootError(null);
    toast.info('Identifiants pré-remplis', 'Vous pouvez maintenant cliquer sur « Se connecter ».');
  };

  const shortcuts = DEMO_LOGIN_SHORTCUTS.map((shortcut) => ({
    ...shortcut,
    account: demoUsers.find((item) => item.id === shortcut.user_id),
  })).filter((item) => item.account);

  const otherAccounts = demoUsers.filter((item) => item.role !== 'admin' || item.id === 'adm_001');

  if (user) return null;

  return (
    <div>
      <p className="eyebrow">Espace personnel</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight text-primary-900 sm:text-[2.3rem]">
        Se connecter
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Accédez à vos favoris, vos visites ou votre espace de gestion. Vous n’avez pas encore de
        compte ?{' '}
        <Link to="/register" className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
          Créer un compte locataire
        </Link>
      </p>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/80 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/70">
        <Info className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-primary-900">Démonstration :</strong> l’authentification
          est simulée dans le navigateur — aucune sécurité réelle. Utilisez uniquement les comptes
          fictifs ci-dessous.
        </p>
      </div>

      {/* Connexion rapide */}
      <section className="mt-6" aria-label="Connexion rapide de démonstration">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[0.82rem] font-bold uppercase tracking-[0.12em] text-ink/50">
            Connexion rapide (démo)
          </h2>
          <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[0.68rem] font-semibold text-primary-700">
            mot de passe : {DEMO_PASSWORD}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {shortcuts.map(({ role, email, account }) => {
            const Icon = ROLE_ICONS[role];
            const pending = pendingShortcut === email;
            return (
              <button
                key={role}
                type="button"
                disabled={busy}
                onClick={() => void handleQuickLogin(email)}
                className="group flex items-center gap-3.5 rounded-2xl border border-primary-900/10 bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(18,60,50,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary-800/25 hover:shadow-soft disabled:cursor-wait disabled:opacity-60"
              >
                <Avatar
                  firstName={account!.first_name}
                  lastName={account!.last_name}
                  size="md"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold text-primary-900">
                      {account!.first_name} {account!.last_name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-primary-700">
                      <Icon className="size-3" aria-hidden="true" />
                      {ROLE_LABELS[role]}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[0.76rem] leading-snug text-ink/50">
                    {ROLE_DESCRIPTIONS[role]}
                  </span>
                </span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-800 transition-colors group-hover:bg-primary-800 group-hover:text-white">
                  {pending ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <ArrowRight className="size-4" aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-primary-900/10" aria-hidden="true" />
        <span className="text-[0.72rem] font-medium uppercase tracking-wider text-ink/40">
          ou avec vos identifiants
        </span>
        <span className="h-px flex-1 bg-primary-900/10" aria-hidden="true" />
      </div>

      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4" noValidate>
        <Input
          label="Adresse e-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@ndako.demo"
          leftIcon={<Mail className="size-4" aria-hidden="true" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Mot de passe"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          leftIcon={<Lock className="size-4" aria-hidden="true" />}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="grid size-8 place-items-center rounded-lg text-ink/45 transition-colors hover:bg-primary-50 hover:text-primary-900"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          }
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="-mt-1 flex justify-end">
          <Link
            to="/forgot-password"
            className="text-[0.8rem] font-semibold text-secondary-700 underline-offset-2 hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        {rootError && <InlineError>{rootError}</InlineError>}

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={busy}
          leftIcon={<LogIn className="size-4" aria-hidden="true" />}
        >
          Se connecter
        </Button>
      </form>

      <div className="mt-5 rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3">
        <button
          type="button"
          onClick={() => setShowAllAccounts((value) => !value)}
          className="flex w-full items-center justify-between gap-3 text-left text-[0.8rem] font-semibold text-primary-900"
          aria-expanded={showAllAccounts}
        >
          Tous les comptes de démonstration ({otherAccounts.length})
          <span className="text-[0.72rem] font-medium text-secondary-700">
            {showAllAccounts ? 'Masquer' : 'Afficher pour pré-remplir'}
          </span>
        </button>
        {showAllAccounts && (
          <ul className="mt-3 grid gap-1.5 border-t border-line pt-3">
            {otherAccounts.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  onClick={() => fillAccount(account.email)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-primary-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[0.82rem] font-semibold text-primary-900">
                      {account.first_name} {account.last_name}
                    </span>
                    <span className="block truncate text-[0.72rem] text-ink/50">{account.email}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[0.64rem] font-bold uppercase tracking-wide text-primary-700">
                    {ROLE_LABELS[account.role]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
