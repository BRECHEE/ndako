import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  UserPlus,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getPostAuthRedirect } from '@/utils/authRedirect';
import {
  emailField,
  firstNameField,
  lastNameField,
  passwordField,
  phoneField,
} from '@/utils/validators';

const registerSchema = z
  .object({
    first_name: firstNameField,
    last_name: lastNameField,
    email: emailField,
    phone: phoneField,
    password: passwordField,
    confirm_password: z.string().min(1, 'Confirmez votre mot de passe.'),
    accept_terms: z.boolean().refine((value) => value, {
      message: 'Vous devez accepter les conditions de la démonstration.',
    }),
  })
  .refine((values) => values.password === values.confirm_password, {
    path: ['confirm_password'],
    message: 'Les deux mots de passe ne correspondent pas.',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { user, register: registerAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: unknown } | null)?.from;

  const [showPassword, setShowPassword] = useState(false);
  const [rootError, setRootError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: '',
      accept_terms: false,
    },
  });

  useEffect(() => {
    if (user) {
      navigate(getPostAuthRedirect(user, from), { replace: true });
    }
  }, [user, from, navigate]);

  const onSubmit = handleSubmit(async (values) => {
    setRootError(null);
    try {
      const created = await registerAccount({
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      toast.success(
        'Compte locataire créé',
        `Bienvenue ${created.first_name} ! Votre espace est prêt : enregistrez vos favoris et demandez vos premières visites.`,
      );
      navigate(getPostAuthRedirect(created, from ?? '/account'), { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La création du compte a échoué.';
      setRootError(message);
    }
  });

  if (user) return null;

  return (
    <div>
      <p className="eyebrow">Compte locataire</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight text-primary-900 sm:text-[2.3rem]">
        Créer un compte
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Gratuit et sans engagement : enregistrez vos favoris, demandez des visites et suivez vos
        rendez-vous. Déjà inscrit ?{' '}
        <Link to="/login" state={from ? { from } : undefined} className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
          Se connecter
        </Link>
      </p>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/80 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/70">
        <Info className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-primary-900">Démonstration :</strong> le compte est
          créé localement dans votre navigateur. N’utilisez pas de véritables informations
          personnelles — aucune sécurité réelle n’est fournie.
        </p>
      </div>

      <form onSubmit={(event) => void onSubmit(event)} className="mt-6 flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Prénom"
            required
            autoComplete="given-name"
            placeholder="Ex. : Grâce"
            leftIcon={<UserRound className="size-4" aria-hidden="true" />}
            error={errors.first_name?.message}
            {...register('first_name')}
          />
          <Input
            label="Nom"
            required
            autoComplete="family-name"
            placeholder="Ex. : Loubaki"
            leftIcon={<UserRound className="size-4" aria-hidden="true" />}
            error={errors.last_name?.message}
            {...register('last_name')}
          />
        </div>

        <Input
          label="Adresse e-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.cg"
          leftIcon={<Mail className="size-4" aria-hidden="true" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Téléphone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="06 123 4567"
          leftIcon={<Phone className="size-4" aria-hidden="true" />}
          hint="Numéro congolais : 06 123 4567 ou +242 06 123 4567."
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label="Mot de passe"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="new-password"
          placeholder="8 caractères minimum"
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
          hint="Au moins 8 caractères, dont une lettre et un chiffre."
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label="Confirmer le mot de passe"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="new-password"
          placeholder="Saisissez à nouveau le mot de passe"
          leftIcon={<Lock className="size-4" aria-hidden="true" />}
          error={errors.confirm_password?.message}
          {...register('confirm_password')}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary-900/10 bg-white px-4 py-3 text-[0.82rem] leading-relaxed text-ink/65 transition-colors hover:border-primary-900/20">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-primary-900/25 accent-primary-800"
              aria-invalid={errors.accept_terms ? true : undefined}
              {...register('accept_terms')}
            />
            <span>
              Je comprends que cette plateforme est une{' '}
              <strong className="font-semibold text-primary-900">démonstration</strong> : les
              annonces, comptes et données sont fictifs et l’authentification est simulée (
              <Link to="/about" className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
                en savoir plus
              </Link>
              ). Consultez notre{' '}
              <Link to="/privacy" className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
                politique de confidentialité
              </Link>{' '}
              et notre{' '}
              <Link to="/cookies" className="font-semibold text-secondary-700 underline-offset-2 hover:underline">
                politique de cookies
              </Link>
              .
            </span>
          </label>
          {errors.accept_terms?.message && (
            <p className="mt-1.5 text-[0.78rem] font-medium text-red-600" role="alert">
              {errors.accept_terms.message}
            </p>
          )}
        </div>

        {rootError && <InlineError>{rootError}</InlineError>}

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          leftIcon={<UserPlus className="size-4" aria-hidden="true" />}
        >
          Créer mon compte locataire
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[0.74rem] text-ink/45">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Les comptes agents et administrateurs sont fournis dans la démonstration (voir README).
        </p>
      </form>
    </div>
  );
}
