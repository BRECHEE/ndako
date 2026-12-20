import { useEffect, useState } from 'react';
import {
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  CarFront,
  CheckCircle2,
  Droplets,
  Info,
  Lock,
  MapPin,
  Maximize,
  ShieldAlert,
  Sofa,
  UserRound,
  XCircle,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Modal } from '@/components/common/Modal';
import { Textarea } from '@/components/common/Textarea';
import { PropertyImage } from './PropertyImage';
import { VerificationBadge } from './PropertyStatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { useToast } from '@/hooks/useToast';
import { useApproveProperty, useRejectProperty } from '@/hooks/useProperties';
import { useUsers } from '@/hooks/useUsers';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import { CONDITION_LABELS, PROPERTY_TYPE_LABELS } from '@/utils/labels';
import type { Property } from '@/types/property';

interface PropertyReviewModalProps {
  open: boolean;
  property: Property | null;
  onClose: () => void;
}

/** Revue administrative d'une annonce en attente : validation ou rejet motivé. */
export function PropertyReviewModal({ open, property, onClose }: PropertyReviewModalProps) {
  const { user } = useAuth();
  const toast = useToast();
  const approve = useApproveProperty();
  const reject = useRejectProperty();
  const neighborhoodsQuery = useNeighborhoods();
  const agentsQuery = useUsers({ role: 'agent' }, { enabled: open });

  const [mode, setMode] = useState<'approve' | 'reject'>('approve');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode('approve');
      setNote('');
      setReason('');
      setError(null);
    }
  }, [open, property?.id]);

  if (!property || !user) return null;

  const busy = approve.isPending || reject.isPending;
  const isAdmin = user.role === 'admin';
  const isOwnListing = property.agent_id === user.id;
  const canReview = isAdmin && !isOwnListing;
  const neighborhood = neighborhoodsQuery.data?.find((item) => item.id === property.neighborhood_id);
  const agent = agentsQuery.data?.find((item) => item.id === property.agent_id);
  const photoCount = property.photos.length;

  const handleApprove = async () => {
    setError(null);
    try {
      await approve.mutateAsync({
        propertyId: property.id,
        actor: user,
        note: note.trim() || undefined,
      });
      toast.success(
        'Annonce validée et publiée',
        `« ${property.title} » est désormais visible dans le catalogue public.`,
      );
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'La validation a échoué.';
      setError(message);
      toast.error('Validation impossible', message);
    }
  };

  const handleReject = async () => {
    if (reason.trim().length < 10) {
      setError('Merci d’indiquer un motif de rejet explicite (10 caractères minimum).');
      return;
    }
    setError(null);
    try {
      await reject.mutateAsync({ propertyId: property.id, actor: user, reason });
      toast.success(
        'Annonce rejetée',
        'L’agent en charge pourra corriger l’annonce et la soumettre à nouveau.',
      );
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Le rejet a échoué.';
      setError(message);
      toast.error('Rejet impossible', message);
    }
  };

  const amenities = [
    { label: 'Eau courante', available: property.water_available, icon: Droplets },
    { label: 'Électricité', available: property.electricity_available, icon: Zap },
    { label: 'Parking', available: property.parking_available, icon: CarFront },
  ];

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Examiner l’annonce"
      description={`${property.reference} · soumise le ${formatDateTime(property.updated_at)}`}
      size="xl"
      closeOnBackdrop={!busy}
      hideCloseButton={busy}
      footer={
        canReview ? (
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Fermer
            </Button>
            {mode === 'approve' ? (
              <>
                <Button
                  variant="danger-outline"
                  onClick={() => {
                    setMode('reject');
                    setError(null);
                  }}
                  disabled={busy}
                  leftIcon={<XCircle className="size-4" aria-hidden="true" />}
                >
                  Rejeter…
                </Button>
                <Button
                  onClick={() => void handleApprove()}
                  loading={approve.isPending}
                  disabled={reject.isPending}
                  leftIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}
                >
                  Valider et publier
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setMode('approve');
                    setError(null);
                  }}
                  disabled={busy}
                >
                  Revenir à la validation
                </Button>
                <Button
                  variant="danger"
                  onClick={() => void handleReject()}
                  loading={reject.isPending}
                  disabled={approve.isPending || reason.trim().length < 10}
                  leftIcon={<XCircle className="size-4" aria-hidden="true" />}
                >
                  Confirmer le rejet
                </Button>
              </>
            )}
          </>
        ) : (
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {!canReview && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-800">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-red-500" aria-hidden="true" />
            <p>
              Seul un administrateur peut valider ou rejeter une annonce. Un agent ne peut pas
            valider ses propres annonces.
            </p>
          </div>
        )}

        {/* En-tête */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-primary-100 sm:h-36 sm:w-56">
            <PropertyImage src={property.photos[0]?.url} alt={property.title} eager />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge status={property.verification_status} />
              <span className="rounded-full bg-primary-50 px-2.5 py-1 text-[0.7rem] font-semibold text-primary-800">
                En attente depuis {formatDateTime(property.updated_at)}
              </span>
            </div>
            <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-primary-900">
              {property.title}
            </h3>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/60">
              <MapPin className="size-4 text-secondary-600" aria-hidden="true" />
              {neighborhood?.name ?? property.neighborhood_id}
              {neighborhood ? ` · ${neighborhood.commune}` : ''}
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-primary-900">
              {formatCurrency(property.monthly_price)}
              <span className="font-sans text-xs font-medium text-ink/45"> /mois</span>
            </p>
            <p className="mt-1 text-[0.78rem] text-ink/50">
              {photoCount} photo{photoCount > 1 ? 's' : ''} fournie{photoCount > 1 ? 's' : ''} ·{' '}
              {PROPERTY_TYPE_LABELS[property.property_type]}
            </p>
          </div>
        </div>

        {/* Caractéristiques */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { icon: Building2, label: 'Type', value: PROPERTY_TYPE_LABELS[property.property_type] },
            { icon: Maximize, label: 'Surface', value: `${property.surface_area} m²` },
            { icon: BedDouble, label: 'Chambres', value: String(property.bedrooms) },
            { icon: Bath, label: 'Salles de bain', value: String(property.bathrooms) },
            { icon: Sofa, label: 'Séjours', value: String(property.living_rooms) },
            { icon: Info, label: 'État général', value: CONDITION_LABELS[property.general_condition] },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-xl border border-line bg-background/60 px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-primary-900">{item.value}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {amenities.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.78rem] font-medium ${
                  item.available
                    ? 'border-secondary-200 bg-secondary-50 text-secondary-800'
                    : 'border-line bg-background text-ink/40 line-through'
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {item.label}
                {!item.available && ' (non)'}
              </span>
            );
          })}
        </div>

        {/* Description */}
        <div>
          <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink/45">Description</h4>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/75">{property.description}</p>
        </div>

        {/* Photos */}
        <div>
          <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink/45">
            Photos ({photoCount})
          </h4>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {property.photos.map((photo, index) => (
              <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-primary-50">
                <PropertyImage src={photo.url} alt={`${property.title} — photo ${index + 1}`} />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-primary-950/70 px-2 py-0.5 text-[0.64rem] font-semibold text-white backdrop-blur">
                    Couverture
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Intervenants */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink/45">
              <UserRound className="size-3.5" aria-hidden="true" />
              Agent en charge
            </p>
            <p className="mt-1.5 text-sm font-semibold text-primary-900">
              {agent ? `${agent.first_name} ${agent.last_name}` : property.agent_id}
            </p>
            <p className="text-[0.78rem] text-ink/55">
              {agent?.agency_name ?? 'Agence partenaire'} · {agent?.email ?? '—'}
            </p>
          </div>
          <div className="rounded-2xl border border-accent-200/70 bg-accent-50/60 px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-accent-800">
              <Lock className="size-3.5" aria-hidden="true" />
              Propriétaire — strictement confidentiel
            </p>
            <p className="mt-1.5 text-sm font-semibold text-primary-900">{property.owner.full_name}</p>
            <p className="text-[0.78rem] text-ink/60">{property.owner.phone}</p>
            <p className="mt-1 text-[0.7rem] text-ink/45">
              Visible uniquement par l’agent en charge et l’administration.
            </p>
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-[0.75rem] text-ink/45">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          Créée le {formatDateTime(property.created_at)} · dernière mise à jour le{' '}
          {formatDateTime(property.updated_at)}
        </p>

        {/* Décision */}
        {canReview && (
          <div className="rounded-2xl border border-primary-900/10 bg-background/70 p-4">
            {mode === 'approve' ? (
              <>
                <h4 className="font-display text-lg font-semibold text-primary-900">Décision de validation</h4>
                <p className="mt-1 text-[0.82rem] leading-relaxed text-ink/60">
                  En validant, l’annonce passe au statut « Publiée » et devient immédiatement visible
                  dans le catalogue public. La décision est tracée avec votre nom.
                </p>
                <Textarea
                  containerClassName="mt-3"
                  label="Note d’approbation (facultative)"
                  rows={2}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ex. : dossier conforme, photos et description vérifiées."
                  maxLength={300}
                />
              </>
            ) : (
              <>
                <h4 className="font-display text-lg font-semibold text-red-800">Motif du rejet</h4>
                <p className="mt-1 text-[0.82rem] leading-relaxed text-ink/60">
                  L’annonce retournera en brouillon chez l’agent avec votre motif. Elle ne sera pas
                  publiée tant qu’elle n’aura pas été corrigée et soumise à nouveau.
                </p>
                <Textarea
                  containerClassName="mt-3"
                  label="Expliquez précisément ce qui doit être corrigé"
                  rows={3}
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    setError(null);
                  }}
                  placeholder="Ex. : photos insuffisantes (ajoutez au moins 3 photos) et description trop vague sur l’état de l’électricité."
                  maxLength={500}
                  error={
                    reason.length > 0 && reason.trim().length < 10
                      ? 'Le motif doit contenir au moins 10 caractères.'
                      : undefined
                  }
                />
              </>
            )}
            {error && <InlineError className="mt-3">{error}</InlineError>}
          </div>
        )}
      </div>
    </Modal>
  );
}
