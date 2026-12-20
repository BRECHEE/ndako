import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CalendarDays,
  CheckCircle2,
  Info,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/PageHeader';
import { Textarea } from '@/components/common/Textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { authService } from '@/services/api/authService';
import { formatDate } from '@/utils/formatDate';
import { ROLE_LABELS } from '@/utils/labels';
import {
  firstNameField,
  lastNameField,
  passwordField,
  phoneField,
} from '@/utils/validators';

const profileSchema = z.object({
  first_name: firstNameField,
  last_name: lastNameField,
  phone: phoneField,
  bio: z.string().trim().max(400, 'La présentation ne doit pas dépasser 400 caractères.'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Saisissez votre mot de passe actuel.'),
    new_password: passwordField,
    confirm_password: z.string().min(1, 'Confirmez le nouveau mot de passe.'),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    path: ['confirm_password'],
    message: 'Les deux nouveaux mots de passe ne correspondent pas.',
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  if (!user) return null;

  const onProfileSubmit = profileForm.handleSubmit(async (values) => {
    setProfileError(null);
    try {
      const updated = await authService.updateProfile(user.id, {
        first_name: values.first_name,
        last_name: values.last_name,
        phone: values.phone,
        bio: values.bio,
      });
      setUser(updated);
      profileForm.reset({
        first_name: updated.first_name,
        last_name: updated.last_name,
        phone: updated.phone,
        bio: updated.bio ?? '',
      });
      toast.success(
        'Profil mis à jour',
        'Vos informations personnelles ont bien été enregistrées.',
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La mise à jour a échoué.';
      setProfileError(message);
      toast.error('Mise à jour impossible', message);
    }
  });

  const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPasswordError(null);
    try {
      await authService.changePassword(user.id, {
        current_password: values.current_password,
        new_password: values.new_password,
      });
      passwordForm.reset({ current_password: '', new_password: '', confirm_password: '' });
      toast.success(
        'Mot de passe modifié',
        'Utilisez votre nouveau mot de passe lors de votre prochaine connexion (démonstration).',
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La modification a échoué.';
      setPasswordError(message);
      toast.error('Modification impossible', message);
    }
  });

  const profileErrors = profileForm.formState.errors;
  const passwordErrors = passwordForm.formState.errors;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Mon compte"
        title="Mon profil"
        description="Mettez à jour vos coordonnées et gérez votre mot de passe de démonstration. Votre adresse e-mail sert d’identifiant de connexion et ne peut pas être modifiée ici."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Carte identité */}
        <aside className="flex flex-col gap-5 rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft xl:sticky xl:top-24 sm:p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar firstName={user.first_name} lastName={user.last_name} size="lg" className="size-20 text-xl" />
              <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border-2 border-white bg-secondary-500 text-white">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-primary-900">
              {user.first_name} {user.last_name}
            </h2>
            <div className="mt-2">
              <Badge tone="primary" dot>
                {ROLE_LABELS[user.role]}
              </Badge>
            </div>
            {user.bio && (
              <p className="mt-3 text-[0.84rem] leading-relaxed text-ink/60">{user.bio}</p>
            )}
          </div>

          <dl className="space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                  Adresse e-mail
                </dt>
                <dd className="break-all font-medium text-primary-900">{user.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                  Téléphone
                </dt>
                <dd className="font-medium text-primary-900">{user.phone}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                  Membre depuis
                </dt>
                <dd className="font-medium text-primary-900">{formatDate(user.created_at)}</dd>
              </div>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 rounded-2xl border border-accent-200/70 bg-accent-50/70 px-3.5 py-3 text-[0.78rem] leading-relaxed text-ink/65">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
            <p>
              Profil de démonstration : vos modifications sont enregistrées uniquement dans ce
              navigateur, sans aucune sécurité réelle.
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Informations personnelles */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800">
                <UserRound className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-primary-900">
                  Informations personnelles
                </h2>
                <p className="mt-1 text-sm text-ink/55">
                  Ces informations apparaissent sur vos demandes de visite envoyées aux agents.
                </p>
              </div>
            </div>

            <form
              onSubmit={(event) => void onProfileSubmit(event)}
              className="mt-6 flex flex-col gap-4"
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Prénom"
                  required
                  autoComplete="given-name"
                  error={profileErrors.first_name?.message}
                  {...profileForm.register('first_name')}
                />
                <Input
                  label="Nom"
                  required
                  autoComplete="family-name"
                  error={profileErrors.last_name?.message}
                  {...profileForm.register('last_name')}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Adresse e-mail (identifiant)"
                  type="email"
                  value={user.email}
                  disabled
                  readOnly
                  leftIcon={<Mail className="size-4" aria-hidden="true" />}
                  hint="L’adresse e-mail ne peut pas être modifiée dans la démonstration."
                />
                <Input
                  label="Téléphone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="06 123 4567"
                  leftIcon={<Phone className="size-4" aria-hidden="true" />}
                  hint="Format congolais : 06 123 4567 ou +242 06 123 4567."
                  error={profileErrors.phone?.message}
                  {...profileForm.register('phone')}
                />
              </div>

              <Textarea
                label="Présentation (facultatif)"
                rows={3}
                placeholder="Quelques mots sur vous, votre recherche, vos préférences de quartier…"
                hint="400 caractères maximum."
                error={profileErrors.bio?.message}
                {...profileForm.register('bio')}
              />

              {profileError && <InlineError>{profileError}</InlineError>}

              <div className="flex justify-end border-t border-line pt-4">
                <Button
                  type="submit"
                  loading={profileForm.formState.isSubmitting}
                  leftIcon={<Save className="size-4" aria-hidden="true" />}
                >
                  Enregistrer le profil
                </Button>
              </div>
            </form>
          </section>

          {/* Mot de passe */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-primary-900">
                  Changer de mot de passe
                </h2>
                <p className="mt-1 text-sm text-ink/55">
                  Mot de passe actuel des comptes de démonstration :{' '}
                  <code className="rounded bg-primary-50 px-1.5 py-0.5 font-mono text-[0.78rem] text-primary-900">
                    demo1234
                  </code>
                </p>
              </div>
            </div>

            <form
              onSubmit={(event) => void onPasswordSubmit(event)}
              className="mt-6 flex flex-col gap-4"
              noValidate
            >
              <Input
                label="Mot de passe actuel"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Votre mot de passe actuel"
                leftIcon={<Lock className="size-4" aria-hidden="true" />}
                error={passwordErrors.current_password?.message}
                {...passwordForm.register('current_password')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nouveau mot de passe"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="8 caractères minimum"
                  leftIcon={<Lock className="size-4" aria-hidden="true" />}
                  hint="Au moins 8 caractères, dont une lettre et un chiffre."
                  error={passwordErrors.new_password?.message}
                  {...passwordForm.register('new_password')}
                />
                <Input
                  label="Confirmer le nouveau mot de passe"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Saisissez-le à nouveau"
                  leftIcon={<Lock className="size-4" aria-hidden="true" />}
                  error={passwordErrors.confirm_password?.message}
                  {...passwordForm.register('confirm_password')}
                />
              </div>

              {passwordError && <InlineError>{passwordError}</InlineError>}

              <div className="flex items-start gap-2.5 rounded-xl border border-primary-900/8 bg-primary-50/50 px-3.5 py-3 text-[0.78rem] leading-relaxed text-ink/55">
                <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                <p>
                  Le changement est immédiat pour les prochaines connexions de démonstration. Il
                  est tracé dans le journal d’activité de la plateforme. Aucun e-mail de
                  confirmation n’est envoyé.
                </p>
              </div>

              <div className="flex justify-end border-t border-line pt-4">
                <Button
                  type="submit"
                  variant="outline"
                  loading={passwordForm.formState.isSubmitting}
                  leftIcon={<KeyRound className="size-4" aria-hidden="true" />}
                >
                  Mettre à jour le mot de passe
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
