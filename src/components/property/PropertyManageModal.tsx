import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Pencil,
  RotateCcw,
  Send,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Modal } from '@/components/common/Modal';
import { Textarea } from '@/components/common/Textarea';
import { PropertyImage } from './PropertyImage';
import { ManagementStatusBadge, VerificationBadge } from './PropertyStatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useChangeAvailability, useSubmitProperty } from '@/hooks/useProperties';
import { formatCurrency } from '@/utils/formatCurrency';
import type { AvailabilityStatus, Property } from '@/types/property';

interface StatusOption {
  status: AvailabilityStatus;
  label: string;
  description: string;
  icon: LucideIcon;
}

function getStatusOptions(current: AvailabilityStatus): StatusOption[] {
  const republish: StatusOption = {
    status: 'available',
    label: 'Remettre en ligne',
    description: 'Le logement redevient visible dans le catalogue public.',
    icon: RotateCcw,
  };
  const unpublish: StatusOption = {
    status: 'unavailable',
    label: 'Marquer indisponible',
    description: 'Masque temporairement le logement du catalogue public.',
    icon: EyeOff,
  };
  const rented: StatusOption = {
    status: 'rented',
    label: 'Marquer comme loué',
    description: 'Retire le logement du catalogue public : il est loué.',
    icon: KeyRound,
  };
  const archived: StatusOption = {
    status: 'archived',
    label: 'Archiver l’annonce',
    description: 'Clôture l’annonce et la conserve dans votre historique.',
    icon: Archive,
  };

  switch (current) {
    case 'available':
      return [unpublish, rented, archived];
    case 'unavailable':
      return [republish, rented, archived];
    case 'rented':
      return [republish, archived];
    case 'archived':
      return [republish, unpublish];
    default:
      return [];
  }
}

const SUCCESS_MESSAGES: Partial<Record<AvailabilityStatus, string>> = {
  available: 'Le logement est de nouveau visible dans le catalogue public.',
  unavailable: 'Le logement est masqué du catalogue public.',
  rented: 'Le logement est retiré du catalogue public.',
  archived: 'L’annonce est archivée et retirée du catalogue public.',
};

interface PropertyManageModalProps {
  open: boolean;
  property: Property | null;
  onClose: () => void;
  /** Fourni par l'espace admin pour ouvrir la revue de validation d'une annonce en attente. */
  onReview?: (property: Property) => void;
}

/** Actions de gestion d'une annonce : soumission, changement de disponibilité, revue admin. */
export function PropertyManageModal({ open, property, onClose, onReview }: PropertyManageModalProps) {
  const { user } = useAuth();
  const toast = useToast();
  const submitProperty = useSubmitProperty();
  const changeAvailability = useChangeAvailability();

  const [selectedStatus, setSelectedStatus] = useState<AvailabilityStatus | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedStatus(null);
      setNote('');
      setError(null);
    }
  }, [open, property?.id]);

  if (!property || !user) return null;

  const isAdmin = user.role === 'admin';
  const isOwnerAgent = user.role === 'agent' && property.agent_id === user.id;
  const isPending = property.availability_status === 'pending' && property.verification_status === 'pending';
  const isDraft = property.availability_status === 'draft';
  const isApproved = property.verification_status === 'approved';
  const busy = submitProperty.isPending || changeAvailability.isPending;
  const cover = property.photos[0]?.url ?? null;
  const canEdit = isAdmin || isOwnerAgent;

  const handleSubmitValidation = async () => {
    setError(null);
    try {
      await submitProperty.mutateAsync({ propertyId: property.id, actor: user });
      toast.success(
        'Annonce soumise à validation',
        'Un administrateur va examiner votre annonce. Vous serez notifié(e) de sa décision.',
      );
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'La soumission a échoué.';
      setError(message);
      toast.error('Soumission impossible', message);
    }
  };

  const handleAvailabilityChange = async () => {
    if (!selectedStatus) return;
    setError(null);
    try {
      await changeAvailability.mutateAsync({
        propertyId: property.id,
        actor: user,
        status: selectedStatus,
        note: note.trim() || undefined,
      });
      toast.success(
        'Statut mis à jour',
        SUCCESS_MESSAGES[selectedStatus] ?? 'La disponibilité du logement a été modifiée.',
      );
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Le changement de statut a échoué.';
      setError(message);
      toast.error('Modification impossible', message);
    }
  };

  const statusOptions = isApproved && !isPending && !isDraft ? getStatusOptions(property.availability_status) : [];

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Gérer l’annonce"
      description={`${property.reference} · ${property.title}`}
      size="lg"
      closeOnBackdrop={!busy}
      hideCloseButton={busy}
      footer={
        <>
          {isDraft && isOwnerAgent && (
            <>
              <Link to={`/agent/properties/${property.id}/edit`} className={buttonStyles({ variant: 'outline' })}>
                <Pencil className="size-4" aria-hidden="true" />
                Modifier
              </Link>
              <Button
                onClick={() => void handleSubmitValidation()}
                loading={submitProperty.isPending}
                disabled={changeAvailability.isPending}
                leftIcon={<Send className="size-4" aria-hidden="true" />}
              >
                Soumettre à validation
              </Button>
            </>
          )}
          {isPending && isAdmin && onReview && (
            <>
              <Button variant="outline" onClick={onClose} disabled={busy}>
                Fermer
              </Button>
              <Button
                onClick={() => {
                  onClose();
                  onReview(property);
                }}
                leftIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}
              >
                Examiner pour validation
              </Button>
            </>
          )}
          {isApproved && statusOptions.length > 0 && canEdit && (
            <>
              <Button variant="outline" onClick={onClose} disabled={changeAvailability.isPending}>
                Annuler
              </Button>
              <Button
                onClick={() => void handleAvailabilityChange()}
                loading={changeAvailability.isPending}
                disabled={!selectedStatus}
              >
                Confirmer le changement
              </Button>
            </>
          )}
          {!isDraft && !(isPending && isAdmin && onReview) && !(isApproved && canEdit) && (
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3.5 rounded-2xl border border-primary-900/8 bg-primary-50/50 p-3.5 sm:flex-row sm:items-center">
          <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-primary-100 sm:w-36">
            <PropertyImage src={cover} alt={property.title} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <ManagementStatusBadge
                availability={property.availability_status}
                verification={property.verification_status}
              />
              <VerificationBadge status={property.verification_status} />
            </div>
            <p className="mt-2 font-display text-lg font-semibold leading-snug text-primary-900">
              {property.title}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-primary-800">
              {formatCurrency(property.monthly_price)}
              <span className="font-sans text-[0.72rem] font-medium text-ink/45"> /mois</span>
            </p>
          </div>
        </div>

        {/* Brouillon / rejetée */}
        {isDraft && property.verification_status === 'rejected' && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-800">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-red-500" aria-hidden="true" />
            <div>
              <p className="font-semibold">Annonce rejetée par l’administration</p>
              {property.rejection_reason && (
                <p className="mt-1 leading-relaxed text-red-700/85">{property.rejection_reason}</p>
              )}
              <p className="mt-1.5 text-[0.8rem] text-red-700/75">
                Corrigez l’annonce puis soumettez-la à nouveau pour validation.
              </p>
            </div>
          </div>
        )}

        {isDraft && !isOwnerAgent && (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary-900/8 bg-primary-50/60 px-3.5 py-3 text-sm text-ink/70">
            <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <p>
              Ce brouillon appartient à un agent. Seul l’agent en charge peut le modifier et le
              soumettre à validation ; un administrateur peut néanmoins le corriger.
            </p>
          </div>
        )}

        {isDraft && isOwnerAgent && (
          <div className="flex items-start gap-2.5 rounded-xl border border-secondary-100 bg-secondary-50/70 px-3.5 py-3 text-sm leading-relaxed text-secondary-900">
            <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <p>
              Une fois soumise, l’annonce est examinée par un administrateur. Elle ne devient
              publique qu’après validation (délai indicatif : moins de 24 h).
            </p>
          </div>
        )}

        {/* En attente */}
        {isPending && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3.5 py-3 text-sm leading-relaxed text-amber-900">
            <Info className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">En attente de validation administrative</p>
              <p className="mt-0.5 text-[0.82rem] text-amber-800/80">
                L’annonce n’est pas encore visible publiquement. Un administrateur doit l’approuver
                ou la rejeter avec un motif.
              </p>
              {isAdmin && property.agent_id === user.id && (
                <p className="mt-1 text-[0.8rem] font-medium text-red-700">
                  Un agent ne peut pas valider ses propres annonces.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Changement de disponibilité */}
        {isApproved && statusOptions.length > 0 && canEdit && (
          <div>
            <h3 className="font-display text-lg font-semibold text-primary-900">
              Changer la disponibilité
            </h3>
            <p className="mt-1 text-sm text-ink/55">
              Le logement est actuellement «{' '}
              {property.availability_status === 'available'
                ? 'publié'
                : property.availability_status === 'unavailable'
                  ? 'indisponible'
                  : property.availability_status === 'rented'
                    ? 'loué'
                    : 'archivé'}
              ». Choisissez le nouveau statut :
            </p>
            <div className="mt-3 flex flex-col gap-2.5" role="radiogroup" aria-label="Nouveau statut">
              {statusOptions.map((option) => {
                const Icon = option.icon;
                const selected = selectedStatus === option.status;
                return (
                  <button
                    key={option.status}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setSelectedStatus(option.status);
                      setError(null);
                    }}
                    className={`flex items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                      selected
                        ? 'border-primary-800 bg-primary-50/70 ring-2 ring-primary-800/10'
                        : 'border-primary-900/10 bg-white hover:border-primary-900/25 hover:bg-primary-50/40'
                    }`}
                  >
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                        selected ? 'bg-primary-800 text-accent-400' : 'bg-primary-50 text-primary-700'
                      }`}
                    >
                      <Icon className="size-[1.1rem]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-primary-900">{option.label}</span>
                      <span className="mt-0.5 block text-[0.8rem] leading-relaxed text-ink/55">
                        {option.description}
                      </span>
                    </span>
                    <span
                      className={`mt-1 grid size-4.5 shrink-0 place-items-center rounded-full border ${
                        selected ? 'border-primary-800 bg-primary-800' : 'border-primary-900/20 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {selected && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedStatus && (
              <Textarea
                containerClassName="mt-4"
                label="Note (facultative)"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Ex. : bien loué à Mme X à compter du 1er janvier."
                maxLength={300}
                hint="Le changement de statut et son auteur sont enregistrés dans le journal d’activité."
              />
            )}
          </div>
        )}

        {isApproved && !canEdit && (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary-900/8 bg-primary-50/60 px-3.5 py-3 text-sm text-ink/70">
            <Lock className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <p>Vous n’êtes pas autorisé à modifier la disponibilité de cette annonce.</p>
          </div>
        )}

        {error && <InlineError>{error}</InlineError>}
      </div>
    </Modal>
  );
}
