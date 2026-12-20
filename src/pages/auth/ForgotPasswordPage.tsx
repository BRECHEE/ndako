import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle2, Info, KeyRound, Mail, Send } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { authService } from '@/services/api/authService';
import { emailField } from '@/utils/validators';

const forgotSchema = z.object({
  email: emailField,
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [rootError, setRootError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setRootError(null);
    setSuccessMessage(null);
    try {
      const response = await authService.requestPasswordReset(values.email.trim());
      setSubmittedEmail(values.email.trim());
      setSuccessMessage(response.message);
    } catch (error) {
      setRootError(
        error instanceof Error ? error.message : 'Impossible de traiter votre demande.',
      );
    }
  });

  return (
    <div>
      <span className="grid size-12 place-items-center rounded-2xl bg-primary-800 text-accent-400">
        <KeyRound className="size-5" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-5">Mot de passe oublié</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight text-primary-900 sm:text-[2.3rem]">
        Réinitialiser l’accès
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Indiquez l’adresse e-mail de votre compte de démonstration. Un lien de réinitialisation
        serait normalement envoyé par e-mail.
      </p>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/80 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/70">
        <Info className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-primary-900">Démonstration :</strong> aucun e-mail
          n’est réellement envoyé et le mot de passe n’est pas modifié par ce formulaire. Tous les
          comptes de démonstration utilisent le mot de passe <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.76rem] text-primary-900">demo1234</code>.
        </p>
      </div>

      {successMessage ? (
        <div className="mt-6 rounded-3xl border border-secondary-200 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary-50 text-secondary-700">
              <CheckCircle2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-primary-900">
                Demande prise en compte (simulation)
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{successMessage}</p>
              <p className="mt-2 text-[0.8rem] text-ink/50">
                Adresse concernée : <span className="font-semibold text-primary-900">{submittedEmail}</span>
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row">
            <Link to="/login" className="flex-1">
              <Button
                variant="outline"
                fullWidth
                leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
              >
                Retour à la connexion
              </Button>
            </Link>
            <Button
              className="flex-1"
              variant="ghost"
              onClick={() => {
                setSuccessMessage(null);
                setRootError(null);
              }}
            >
              Essayer une autre adresse
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={(event) => void onSubmit(event)} className="mt-6 flex flex-col gap-4" noValidate>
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

          {rootError && <InlineError>{rootError}</InlineError>}

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            leftIcon={<Send className="size-4" aria-hidden="true" />}
            className="mt-1"
          >
            Envoyer le lien (simulation)
          </Button>
        </form>
      )}

      {!successMessage && (
        <p className="mt-6 text-center text-sm text-ink/55">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-secondary-700 underline-offset-2 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour à la connexion
          </Link>
        </p>
      )}
    </div>
  );
}
