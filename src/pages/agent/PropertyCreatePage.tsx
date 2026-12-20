import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Send, ShieldCheck } from 'lucide-react';
import { PropertyForm } from '@/components/agent/PropertyForm';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useCreateProperty, useSubmitProperty } from '@/hooks/useProperties';
import type { PropertyInput } from '@/types/property';

const STEPS = [
  { icon: FileText, title: 'Brouillon privé', text: 'L’annonce n’est visible que par vous et l’administration.' },
  { icon: Send, title: 'Soumission', text: 'Vous la transmettez à un administrateur pour examen.' },
  { icon: ShieldCheck, title: 'Publication', text: 'Une fois validée, elle rejoint le catalogue public.' },
];

export function PropertyCreatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const createProperty = useCreateProperty();
  const submitProperty = useSubmitProperty();
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  if (!user) return null;

  const handleCreate = async (input: PropertyInput) => {
    setBusy(true);
    setServerError(null);
    try {
      const created = await createProperty.mutateAsync({ agentId: user.id, input });
      toast.success(
        'Brouillon enregistré',
        'Votre annonce est enregistrée en brouillon. Relisez-la puis soumettez-la à validation quand vous êtes prêt(e).',
      );
      navigate(`/agent/properties/${created.id}/edit`, { replace: true, state: { justCreated: true } });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’enregistrement a échoué.';
      setServerError(message);
      toast.error('Enregistrement impossible', message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAndSubmit = async (input: PropertyInput) => {
    setBusy(true);
    setServerError(null);
    let createdId: string | null = null;
    try {
      const created = await createProperty.mutateAsync({ agentId: user.id, input });
      createdId = created.id;
      await submitProperty.mutateAsync({ propertyId: created.id, actor: user });
      toast.success(
        'Annonce soumise à validation',
        'Un administrateur va examiner votre annonce. Vous serez informé(e) de sa décision dans « Mes annonces ».',
      );
      navigate('/agent/properties', { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’opération a échoué.';
      if (createdId) {
        toast.error(
          'Soumission impossible',
          `Le brouillon a bien été enregistré, mais la soumission a échoué : ${message}`,
        );
        navigate(`/agent/properties/${createdId}/edit`, { replace: true });
      } else {
        setServerError(message);
        toast.error('Enregistrement impossible', message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/agent/properties"
          className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-ink/55 transition-colors hover:text-primary-900"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour à mes annonces
        </Link>
        <p className="eyebrow mt-4">Espace agent · Nouvelle annonce</p>
        <h1 className="mt-2 text-2xl font-semibold text-primary-900 sm:text-3xl">
          Créer une annonce de location
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/60">
          Renseignez les informations du logement avec soin : une fiche complète, des photos
          fidèles et des coordonnées propriétaire exactes accélèrent la validation par
          l’administration.
        </p>
      </div>

      {/* Rappel du parcours */}
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="flex items-start gap-3 rounded-2xl border border-primary-900/8 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(18,60,50,0.03)]"
            >
              <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
                <Icon className="size-[1.1rem]" aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary-800 text-[0.62rem] font-bold text-white">
                  {index + 1}
                </span>
              </span>
              <div>
                <p className="text-sm font-semibold text-primary-900">{step.title}</p>
                <p className="mt-0.5 text-[0.78rem] leading-relaxed text-ink/55">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex items-start gap-2.5 rounded-2xl border border-secondary-100 bg-secondary-50/70 px-4 py-3.5 text-[0.82rem] leading-relaxed text-secondary-900">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Rappel :</strong> un agent ne peut pas valider ses propres
          annonces. Seul un administrateur peut approuver ou rejeter une annonce soumise. Les
          informations du propriétaire restent strictement privées.
        </p>
      </div>

      <PropertyForm
        mode="create"
        onSubmit={handleCreate}
        onSubmitAndSubmit={handleCreateAndSubmit}
        submitting={busy}
        serverError={serverError}
      />
    </div>
  );
}
