import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle2, Eye, Info, ShieldAlert } from 'lucide-react';
import { PropertyForm } from '@/components/agent/PropertyForm';
import { ButtonLink } from '@/components/common/Button';
import { ErrorState } from '@/components/common/ErrorState';
import { PageLoader } from '@/components/common/Spinner';
import { ManagementStatusBadge, VerificationBadge } from '@/components/property/PropertyStatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useProperty, useSubmitProperty, useUpdateProperty } from '@/hooks/useProperties';
import { formatDateShort } from '@/utils/formatDate';
import type { PropertyInput } from '@/types/property';

export function PropertyEditPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const justCreated = Boolean((location.state as { justCreated?: boolean } | null)?.justCreated);

  const propertyQuery = useProperty(id);
  const updateProperty = useUpdateProperty();
  const submitProperty = useSubmitProperty();
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  if (!user) return null;

  if (propertyQuery.isLoading) {
    return <PageLoader label="Chargement de l’annonce…" />;
  }

  if (propertyQuery.isError) {
    return (
      <ErrorState
        title="Impossible de charger l’annonce"
        message="Une erreur est survenue lors de la récupération de cette annonce."
        onRetry={() => void propertyQuery.refetch()}
      />
    );
  }

  const property = propertyQuery.data;

  if (!property) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-primary-900/8 bg-white px-6 py-12 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
          <Building2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-primary-900">Annonce introuvable</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          Cette annonce n’existe pas ou a été supprimée. Retournez à votre liste pour poursuivre.
        </p>
        <ButtonLink to="/agent/properties" className="mt-6" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
          Retour à mes annonces
        </ButtonLink>
      </div>
    );
  }

  if (property.agent_id !== user.id && user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-100 bg-red-50/60 px-6 py-12 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-red-600">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-primary-900">Accès refusé</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/65">
          Cette annonce appartient à un autre agent. Vous ne pouvez pas la modifier.
        </p>
        <ButtonLink to="/agent/properties" className="mt-6" variant="outline">
          Retour à mes annonces
        </ButtonLink>
      </div>
    );
  }

  const isPublic = property.availability_status === 'available' && property.verification_status === 'approved';

  const handleUpdate = async (input: PropertyInput) => {
    setBusy(true);
    setServerError(null);
    try {
      await updateProperty.mutateAsync({ propertyId: property.id, actor: user, input });
      toast.success(
        'Modifications enregistrées',
        'Les changements importants ont été tracés dans le journal d’activité.',
      );
      navigate('/agent/properties');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’enregistrement a échoué.';
      setServerError(message);
      toast.error('Enregistrement impossible', message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateAndSubmit = async (input: PropertyInput) => {
    setBusy(true);
    setServerError(null);
    try {
      await updateProperty.mutateAsync({ propertyId: property.id, actor: user, input });
      await submitProperty.mutateAsync({ propertyId: property.id, actor: user });
      toast.success(
        property.verification_status === 'rejected'
          ? 'Annonce corrigée et re-soumise'
          : 'Annonce soumise à validation',
        'Un administrateur va examiner votre annonce. Vous serez informé(e) de sa décision dans « Mes annonces ».',
      );
      navigate('/agent/properties');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’opération a échoué.';
      setServerError(message);
      toast.error('Soumission impossible', message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <Link
            to="/agent/properties"
            className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-ink/55 transition-colors hover:text-primary-900"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour à mes annonces
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <ManagementStatusBadge
              availability={property.availability_status}
              verification={property.verification_status}
            />
            <VerificationBadge status={property.verification_status} />
            <span className="text-[0.76rem] font-medium text-ink/45">
              {property.reference} · créée le {formatDateShort(property.created_at)}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-primary-900 sm:text-3xl">
            Modifier l’annonce
          </h1>
          <p className="mt-1 line-clamp-1 text-sm text-ink/55">{property.title}</p>
        </div>
        {isPublic && (
          <Link
            to={`/properties/${property.id}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-primary-800/15 bg-white px-5 text-sm font-semibold text-primary-900 transition-colors hover:border-primary-800/30"
          >
            <Eye className="size-4" aria-hidden="true" />
            Voir la fiche publique
          </Link>
        )}
      </div>

      {justCreated && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3.5 text-sm leading-relaxed text-secondary-900">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
          <p>
            <strong className="font-semibold">Brouillon enregistré.</strong> Votre annonce n’est pas
            encore visible publiquement. Relisez-la, puis choisissez « Enregistrer et soumettre »
            pour l’envoyer à validation, ou enregistrez vos modifications pour continuer plus tard.
          </p>
        </div>
      )}

      {isPublic && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-primary-900/8 bg-white px-4 py-3.5 text-sm leading-relaxed text-ink/65">
          <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
          <p>
            Cette annonce est publiée. Toute modification importante (titre, description, loyer,
            photos, équipements…) est enregistrée dans le journal d’activité avec votre nom. Pour
            la retirer du catalogue, utilisez « Gérer le statut » depuis la liste des annonces.
          </p>
        </div>
      )}

      <PropertyForm
        mode="edit"
        initialProperty={property}
        onSubmit={handleUpdate}
        onSubmitAndSubmit={
          property.availability_status === 'draft' ? handleUpdateAndSubmit : undefined
        }
        submitting={busy}
        serverError={serverError}
      />
    </div>
  );
}
