import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertTriangle,
  Building2,
  Info,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Tag,
  Type,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorState, InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/PageHeader';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/hooks/useAuth';
import {
  useResetDemoData,
  useSettings,
  useUpdateSettings,
} from '@/hooks/useSettings';
import { defaultSettings, PLATFORM_RULES } from '@/data';
import { formatDateTime } from '@/utils/formatDate';
import { emailField } from '@/utils/validators';

const settingsSchema = z.object({
  platform_name: z
    .string()
    .trim()
    .min(2, 'Le nom de la plateforme doit contenir au moins 2 caractères.')
    .max(40, 'Le nom de la plateforme ne doit pas dépasser 40 caractères.'),
  tagline: z
    .string()
    .trim()
    .min(5, 'Le slogan doit contenir au moins 5 caractères.')
    .max(120, 'Le slogan ne doit pas dépasser 120 caractères.'),
  contact_email: emailField,
  contact_phone: z
    .string()
    .trim()
    .min(6, 'Le numéro de téléphone de contact est invalide.')
    .max(30, 'Le numéro de téléphone est trop long.'),
  contact_address: z
    .string()
    .trim()
    .min(5, 'L’adresse de contact est invalide.')
    .max(160, 'L’adresse ne doit pas dépasser 160 caractères.'),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export function AdminSettingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const settingsQuery = useSettings();
  const updateSettings = useUpdateSettings();
  const resetDemoData = useResetDemoData();

  const [rootError, setRootError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      platform_name: defaultSettings.platform_name,
      tagline: defaultSettings.tagline,
      contact_email: defaultSettings.contact_email,
      contact_phone: defaultSettings.contact_phone,
      contact_address: defaultSettings.contact_address,
    },
  });

  const settings = settingsQuery.data;

  useEffect(() => {
    if (settings) {
      reset({
        platform_name: settings.platform_name,
        tagline: settings.tagline,
        contact_email: settings.contact_email,
        contact_phone: settings.contact_phone,
        contact_address: settings.contact_address,
      });
    }
  }, [settings, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!user) return;
    setRootError(null);
    try {
      const updated = await updateSettings.mutateAsync({
        actor: user,
        input: {
          platform_name: values.platform_name,
          tagline: values.tagline,
          contact_email: values.contact_email,
          contact_phone: values.contact_phone,
          contact_address: values.contact_address,
        },
      });
      reset({
        platform_name: updated.platform_name,
        tagline: updated.tagline,
        contact_email: updated.contact_email,
        contact_phone: updated.contact_phone,
        contact_address: updated.contact_address,
      });
      toast.success(
        'Paramètres enregistrés',
        'Les informations de contact et l’identité de la plateforme ont été mises à jour.',
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’enregistrement a échoué.';
      setRootError(message);
      toast.error('Enregistrement impossible', message);
    }
  });

  const handleResetDemo = async () => {
    try {
      await resetDemoData.mutateAsync();
      toast.success(
        'Données de démonstration réinitialisées',
        'La page va se recharger avec les annonces, comptes, visites et quartiers d’origine.',
      );
      setResetOpen(false);
      window.setTimeout(() => window.location.reload(), 700);
    } catch (error) {
      toast.error(
        'Réinitialisation impossible',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
      setResetOpen(false);
    }
  };

  const busy = isSubmitting || updateSettings.isPending;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration · Configuration"
        title="Paramètres de la plateforme"
        description="Personnalisez l’identité et les coordonnées de contact affichées sur le site public, consultez les règles de gouvernance applicables et, si besoin, réinitialisez intégralement les données de démonstration."
      />

      {settingsQuery.isError ? (
        <ErrorState
          title="Impossible de charger les paramètres"
          message="Une erreur est survenue lors de la récupération de la configuration."
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            {/* Formulaire */}
            <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                  <Settings className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-primary-900">
                    Identité et coordonnées
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink/55">
                    Ces informations sont utilisées sur la page de contact, le pied de page et la
                    page « À propos ».
                  </p>
                </div>
              </div>

              {settingsQuery.isLoading ? (
                <div className="mt-6 space-y-4">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <div className="skeleton h-3.5 w-32 rounded-full" />
                      <div className="skeleton h-11 w-full rounded-xl" />
                    </div>
                  ))}
                  <div className="skeleton h-11 w-40 rounded-xl" />
                </div>
              ) : (
                <form
                  onSubmit={(event) => void onSubmit(event)}
                  className="mt-6 flex flex-col gap-4"
                  noValidate
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Nom de la plateforme"
                      required
                      leftIcon={<Type className="size-4" aria-hidden="true" />}
                      hint="2 à 40 caractères."
                      error={errors.platform_name?.message}
                      {...register('platform_name')}
                    />
                    <Input
                      label="Slogan"
                      required
                      leftIcon={<Tag className="size-4" aria-hidden="true" />}
                      hint="5 à 120 caractères."
                      error={errors.tagline?.message}
                      {...register('tagline')}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="E-mail de contact"
                      type="email"
                      required
                      leftIcon={<Mail className="size-4" aria-hidden="true" />}
                      error={errors.contact_email?.message}
                      {...register('contact_email')}
                    />
                    <Input
                      label="Téléphone de contact"
                      type="tel"
                      required
                      leftIcon={<Phone className="size-4" aria-hidden="true" />}
                      error={errors.contact_phone?.message}
                      {...register('contact_phone')}
                    />
                  </div>

                  <Input
                    label="Adresse de contact"
                    required
                    leftIcon={<MapPin className="size-4" aria-hidden="true" />}
                    hint="Adresse fictive affichée à titre indicatif dans la démonstration."
                    error={errors.contact_address?.message}
                    {...register('contact_address')}
                  />

                  {rootError && <InlineError>{rootError}</InlineError>}

                  <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[0.78rem] text-ink/45">
                      {settings?.updated_at
                        ? `Dernière mise à jour : ${formatDateTime(settings.updated_at)}`
                        : 'Paramètres par défaut de la démonstration'}
                    </p>
                    <Button
                      type="submit"
                      loading={busy}
                      disabled={!isDirty || busy}
                      leftIcon={<Save className="size-4" aria-hidden="true" />}
                      className="shrink-0"
                    >
                      Enregistrer les paramètres
                    </Button>
                  </div>
                </form>
              )}
            </section>

            {/* Réinitialisation */}
            <section className="rounded-3xl border border-red-100 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
                  <RotateCcw className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-semibold text-primary-900">
                    Réinitialiser la démonstration
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink/55">
                    Restaure l’état d’origine de la base de démonstration locale : les 21 annonces
                    fictives, les 10 quartiers, les comptes de démonstration, les visites, les
                    favoris, le journal d’activité et les paramètres par défaut.
                  </p>
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3.5 py-3 text-[0.8rem] leading-relaxed text-amber-900">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
                    <p>
                      Toutes les modifications effectuées dans ce navigateur (annonces créées,
                      validations, visites, comptes, mots de passe modifiés…) seront perdues. La
                      page sera rechargée automatiquement. Les comptes de démonstration retrouveront
                      le mot de passe <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.76rem]">demo1234</code>.
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Button
                      variant="danger"
                      onClick={() => setResetOpen(true)}
                      loading={resetDemoData.isPending}
                      leftIcon={<RotateCcw className="size-4" aria-hidden="true" />}
                    >
                      Réinitialiser les données de démo
                    </Button>
                    <span className="text-[0.76rem] text-ink/45">
                      Action irréversible dans ce navigateur.
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Règles de gouvernance */}
          <aside className="flex flex-col gap-5">
            <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-primary-900">
                    Règles de gouvernance
                  </h2>
                  <p className="mt-1 text-sm text-ink/55">
                    Règles métier appliquées par la plateforme (lecture seule).
                  </p>
                </div>
              </div>
              <ol className="mt-5 space-y-4">
                {PLATFORM_RULES.map((rule, index) => (
                  <li key={rule.title} className="flex items-start gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-800 text-[0.72rem] font-bold text-accent-400">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-primary-900">{rule.title}</p>
                      <p className="mt-0.5 text-[0.82rem] leading-relaxed text-ink/55">
                        {rule.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-3xl border border-primary-900/8 bg-primary-950 p-5 text-white sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-accent-300">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold">Architecture prête pour l’API</h2>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-primary-100/70">
                    En mode démonstration, toutes les opérations passent par une couche de services
                    simulant une future API REST Laravel + MySQL (annonces, visites, comptes,
                    quartiers, journal d’activité, paramètres).
                  </p>
                </div>
              </div>
              <p className="mt-4 flex items-start gap-2 border-t border-white/10 pt-4 text-[0.78rem] leading-relaxed text-primary-100/60">
                <Info className="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden="true" />
                Les données de cette démonstration sont fictives et stockées uniquement dans le
                localStorage de ce navigateur.
              </p>
            </section>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => {
          if (!resetDemoData.isPending) setResetOpen(false);
        }}
        onConfirm={handleResetDemo}
        title="Réinitialiser toutes les données de démonstration ?"
        description="Toutes les annonces créées ou modifiées, les validations, les visites, les comptes ajoutés, les favoris, le journal d’activité et les paramètres personnalisés seront remplacés par les données d’origine. La page sera rechargée."
        confirmLabel="Oui, réinitialiser"
        variant="danger"
        loading={resetDemoData.isPending}
      />
    </div>
  );
}
