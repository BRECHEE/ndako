import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquareText,
  Phone,
  UserCog,
  XCircle,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { PropertyImage } from '@/components/property/PropertyImage';
import { VisitStatusBadge } from '@/components/property/PropertyStatusBadge';
import { dateInDays } from '@/data/seedHelpers';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useUsers } from '@/hooks/useUsers';
import { useReassignVisit, useUpdateVisitStatus } from '@/hooks/useVisits';
import { formatCurrency } from '@/utils/formatCurrency';
import {
  addDays,
  formatRelativeTime,
  formatTimeSlot,
  formatVisitDate,
  isFutureDate,
  toDateInputValue,
} from '@/utils/formatDate';
import { isActiveVisitStatus, PROPERTY_TYPE_LABELS } from '@/utils/labels';
import { VISIT_TIME_SLOTS } from '@/types/visit';
import type { VisitDetails } from '@/types/visit';

type VisitPerspective = 'user' | 'agent' | 'admin';
type QuickAction = 'confirmed' | 'completed' | 'cancelled';

const ACTION_COPY: Record<QuickAction, { title: string; confirmLabel: string }> = {
  confirmed: { title: 'Confirmer la visite', confirmLabel: 'Confirmer la visite' },
  completed: { title: 'Marquer la visite comme effectuée', confirmLabel: 'Marquer comme effectuée' },
  cancelled: { title: 'Annuler la visite', confirmLabel: 'Annuler la visite' },
};

interface VisitCardProps {
  visit: VisitDetails;
  perspective: VisitPerspective;
}

/** Carte de demande de visite avec actions contextuelles (locataire, agent, administrateur). */
export function VisitCard({ visit, perspective }: VisitCardProps) {
  const { user } = useAuth();
  const toast = useToast();
  const updateStatus = useUpdateVisitStatus();
  const reassign = useReassignVisit();

  const [action, setAction] = useState<QuickAction | null>(null);
  const [actionNote, setActionNote] = useState('');

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleNote, setRescheduleNote] = useState('');
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  const [reassignOpen, setReassignOpen] = useState(false);
  const [reassignAgentId, setReassignAgentId] = useState('');
  const [reassignNote, setReassignNote] = useState('');
  const [reassignError, setReassignError] = useState<string | null>(null);

  const agentsQuery = useUsers(
    { role: 'agent' },
    { enabled: perspective === 'admin' && reassignOpen },
  );

  if (!user) return null;

  const active = isActiveVisitStatus(visit.status);
  const canConfirm = active && visit.status !== 'confirmed';
  const canReschedule = visit.status === 'pending' || visit.status === 'confirmed';
  const canComplete = visit.status === 'confirmed';
  const isStaff = perspective === 'agent' || perspective === 'admin';
  const tenantName = `${visit.user.first_name} ${visit.user.last_name}`;
  const agentName = `${visit.agent.first_name} ${visit.agent.last_name}`;
  const tomorrow = toDateInputValue(addDays(new Date(), 1));

  const openAction = (next: QuickAction) => {
    setActionNote('');
    setAction(next);
  };

  const handleQuickAction = async () => {
    if (!action) return;
    try {
      await updateStatus.mutateAsync({
        visitId: visit.id,
        actor: user,
        update: {
          status: action,
          agent_note: isStaff && actionNote.trim() ? actionNote.trim() : undefined,
        },
      });
      const messages: Record<QuickAction, [string, string]> = {
        confirmed: [
          'Visite confirmée',
          `${tenantName} est informé(e) du créneau du ${formatVisitDate(visit.preferred_date, { short: true })} à ${formatTimeSlot(visit.preferred_time)}.`,
        ],
        completed: ['Visite marquée comme effectuée', 'La demande de visite est maintenant clôturée.'],
        cancelled: [
          perspective === 'user' ? 'Demande de visite annulée' : 'Visite annulée',
          perspective === 'user'
            ? 'Votre demande a bien été annulée.'
            : `${tenantName} a été informé(e) de l’annulation.`,
        ],
      };
      const [title, message] = messages[action];
      toast.success(title, message);
      setAction(null);
    } catch (error) {
      toast.error(
        'Action impossible',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
    }
  };

  const openReschedule = () => {
    setRescheduleDate(isFutureDate(visit.preferred_date) ? visit.preferred_date : dateInDays(2));
    setRescheduleTime(visit.preferred_time);
    setRescheduleNote('');
    setRescheduleError(null);
    setRescheduleOpen(true);
  };

  const handleReschedule = async () => {
    if (!isFutureDate(rescheduleDate)) {
      setRescheduleError('La nouvelle date doit être au moins le lendemain d’aujourd’hui.');
      return;
    }
    if (!VISIT_TIME_SLOTS.some((slot) => slot.value === rescheduleTime)) {
      setRescheduleError('Merci de choisir un créneau horaire proposé.');
      return;
    }
    setRescheduleError(null);
    try {
      await updateStatus.mutateAsync({
        visitId: visit.id,
        actor: user,
        update: {
          status: 'rescheduled',
          preferred_date: rescheduleDate,
          preferred_time: rescheduleTime,
          agent_note:
            rescheduleNote.trim() ||
            'Nouveau créneau proposé : merci de confirmer votre disponibilité.',
        },
      });
      toast.success(
        'Visite reportée',
        `Nouveau créneau proposé : ${formatVisitDate(rescheduleDate, { short: true })} à ${formatTimeSlot(rescheduleTime)}.`,
      );
      setRescheduleOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Le report a échoué.';
      setRescheduleError(message);
      toast.error('Report impossible', message);
    }
  };

  const openReassign = () => {
    setReassignAgentId('');
    setReassignNote('');
    setReassignError(null);
    setReassignOpen(true);
  };

  const handleReassign = async () => {
    if (!reassignAgentId) {
      setReassignError('Choisissez l’agent à qui confier cette visite.');
      return;
    }
    setReassignError(null);
    try {
      await reassign.mutateAsync({
        visitId: visit.id,
        actor: user,
        newAgentId: reassignAgentId,
        note: reassignNote.trim() || undefined,
      });
      toast.success('Visite réaffectée', 'Le nouvel agent en charge a été enregistré.');
      setReassignOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La réaffectation a échoué.';
      setReassignError(message);
      toast.error('Réaffectation impossible', message);
    }
  };

  const closeActionDialog = () => {
    if (!updateStatus.isPending) setAction(null);
  };

  const actionDescription =
    action === 'confirmed'
      ? `Confirmez-vous la visite de ${tenantName} pour « ${visit.property.title} » le ${formatVisitDate(visit.preferred_date)} à ${formatTimeSlot(visit.preferred_time)} ?`
      : action === 'completed'
        ? `La visite de ${tenantName} pour « ${visit.property.title} » a-t-elle bien eu lieu ? La demande sera clôturée.`
        : perspective === 'user'
          ? `Voulez-vous vraiment annuler votre demande de visite pour « ${visit.property.title} » ? Cette action est définitive.`
          : `Annuler la visite de ${tenantName} pour « ${visit.property.title} » ? Le locataire sera informé de l’annulation.`;

  const availableAgents = (agentsQuery.data ?? []).filter(
    (agent) => agent.is_active && agent.id !== visit.agent_id,
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-primary-900/8 bg-white shadow-[0_1px_2px_rgba(18,60,50,0.04),0_10px_26px_-22px_rgba(18,60,50,0.2)]">
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-4">
          <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-primary-50 sm:block">
            <PropertyImage src={visit.property.cover_url} alt={visit.property.title} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <VisitStatusBadge status={visit.status} />
              <span className="text-[0.72rem] font-medium text-ink/45">
                {visit.reference} · demandée {formatRelativeTime(visit.created_at)}
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-[1.1rem] font-semibold leading-snug text-primary-900">
              {visit.property.is_public ? (
                <Link to={`/properties/${visit.property.id}`} className="hover:underline">
                  {visit.property.title}
                </Link>
              ) : (
                visit.property.title
              )}
            </h3>
            <p className="mt-1 text-[0.8rem] text-ink/55">
              {visit.property.neighborhood_name} · {PROPERTY_TYPE_LABELS[visit.property.property_type]} ·{' '}
              {formatCurrency(visit.property.monthly_price)} / mois
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 rounded-xl bg-primary-50/60 p-3.5 text-sm sm:grid-cols-3">
          <p className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                Date souhaitée
              </span>
              <span className="font-medium text-primary-900">
                {formatVisitDate(visit.preferred_date, { short: true })}
              </span>
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <Clock className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                Créneau
              </span>
              <span className="font-medium text-primary-900">
                {VISIT_TIME_SLOTS.find((slot) => slot.value === visit.preferred_time)?.label ??
                  formatTimeSlot(visit.preferred_time)}
              </span>
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <Phone className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                Téléphone de contact
              </span>
              <span className="font-medium text-primary-900">{visit.contact_phone}</span>
            </span>
          </p>
        </div>

        {/* Personnes concernées */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {perspective !== 'user' && (
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line px-3.5 py-2.5">
              <Avatar firstName={visit.user.first_name} lastName={visit.user.last_name} size="sm" />
              <div className="min-w-0">
                <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">Locataire</p>
                <p className="truncate text-sm font-semibold text-primary-900">{tenantName}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-[0.74rem] text-ink/55">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="size-3" aria-hidden="true" />
                    {visit.contact_phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="size-3" aria-hidden="true" />
                    {visit.user.email}
                  </span>
                </p>
              </div>
            </div>
          )}

          {(perspective === 'user' || perspective === 'admin') && (
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line px-3.5 py-2.5">
              <Avatar firstName={visit.agent.first_name} lastName={visit.agent.last_name} size="sm" />
              <div className="min-w-0">
                <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                  Agent en charge
                </p>
                <p className="truncate text-sm font-semibold text-primary-900">{agentName}</p>
                <p className="truncate text-[0.74rem] text-ink/55">
                  {visit.agent.agency_name ?? 'Ndako Partenaires'}
                  {visit.agent.phone ? ` · ${visit.agent.phone}` : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        {visit.message && (
          <div className="rounded-xl border border-line bg-background/60 px-3.5 py-3 text-sm leading-relaxed text-ink/70">
            <p className="mb-1 flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-ink/45">
              <MessageSquareText className="size-3.5" aria-hidden="true" />
              Message {perspective === 'user' ? 'envoyé' : 'du locataire'}
            </p>
            {visit.message}
          </div>
        )}

        {visit.agent_note && (
          <div className="rounded-xl border border-accent-200/70 bg-accent-50/70 px-3.5 py-3 text-sm leading-relaxed text-ink/75">
            <p className="mb-1 text-[0.7rem] font-bold uppercase tracking-wider text-accent-800">
              {visit.status === 'rescheduled'
                ? 'Nouveau créneau proposé'
                : perspective === 'user'
                  ? 'Note de l’équipe Ndako'
                  : 'Note de l’agent'}
            </p>
            {visit.agent_note}
            {visit.status === 'rescheduled' && (
              <p className="mt-1.5 text-[0.78rem] font-medium text-accent-900">
                Rendez-vous proposé le {formatVisitDate(visit.preferred_date)} à{' '}
                {formatTimeSlot(visit.preferred_time)}.
              </p>
            )}
          </div>
        )}

        {active && (
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            {perspective === 'user' && (
              <Button
                variant="danger-outline"
                size="sm"
                onClick={() => openAction('cancelled')}
                leftIcon={<XCircle className="size-4" aria-hidden="true" />}
              >
                Annuler ma demande
              </Button>
            )}

            {isStaff && (
              <>
                {canConfirm && (
                  <Button
                    size="sm"
                    onClick={() => openAction('confirmed')}
                    leftIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}
                  >
                    Confirmer
                  </Button>
                )}
                {canComplete && (
                  <Button
                    size="sm"
                    onClick={() => openAction('completed')}
                    leftIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}
                  >
                    Marquer effectuée
                  </Button>
                )}
                {canReschedule && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openReschedule}
                    leftIcon={<CalendarClock className="size-4" aria-hidden="true" />}
                  >
                    Reporter
                  </Button>
                )}
                <Button
                  variant="danger-outline"
                  size="sm"
                  onClick={() => openAction('cancelled')}
                  leftIcon={<XCircle className="size-4" aria-hidden="true" />}
                >
                  Annuler
                </Button>
              </>
            )}

            {perspective === 'admin' && (
              <Button
                variant="outline"
                size="sm"
                onClick={openReassign}
                leftIcon={<UserCog className="size-4" aria-hidden="true" />}
                className="sm:ml-auto"
              >
                Réaffecter
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Confirmation d'une action rapide */}
      <ConfirmDialog
        open={action !== null}
        onClose={closeActionDialog}
        onConfirm={handleQuickAction}
        title={action ? ACTION_COPY[action].title : ''}
        description={actionDescription}
        confirmLabel={action ? ACTION_COPY[action].confirmLabel : 'Confirmer'}
        variant={action === 'cancelled' ? 'danger' : 'primary'}
        loading={updateStatus.isPending}
      >
        {isStaff && action !== null && (
          <Textarea
            label={action === 'cancelled' ? 'Motif de l’annulation (facultatif)' : 'Note pour le locataire (facultatif)'}
            rows={3}
            value={actionNote}
            onChange={(event) => setActionNote(event.target.value)}
            placeholder={
              action === 'cancelled'
                ? 'Ex. : le propriétaire ne sera pas disponible à cette date.'
                : 'Ex. : rendez-vous devant l’immeuble, merci d’appeler à votre arrivée.'
            }
            maxLength={400}
          />
        )}
      </ConfirmDialog>

      {/* Report de visite */}
      <Modal
        open={rescheduleOpen}
        onClose={() => {
          if (!updateStatus.isPending) setRescheduleOpen(false);
        }}
        title="Reporter la visite"
        description={`Proposez un nouveau créneau à ${tenantName} pour « ${visit.property.title} ».`}
        size="md"
        closeOnBackdrop={!updateStatus.isPending}
        hideCloseButton={updateStatus.isPending}
        footer={
          <>
            <Button variant="outline" onClick={() => setRescheduleOpen(false)} disabled={updateStatus.isPending}>
              Annuler
            </Button>
            <Button onClick={() => void handleReschedule()} loading={updateStatus.isPending}>
              Proposer ce créneau
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-primary-50/60 px-3.5 py-3 text-[0.82rem] text-ink/65">
            Créneau actuel :{' '}
            <span className="font-semibold text-primary-900">
              {formatVisitDate(visit.preferred_date)} à {formatTimeSlot(visit.preferred_time)}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nouvelle date"
              type="date"
              min={tomorrow}
              value={rescheduleDate}
              onChange={(event) => setRescheduleDate(event.target.value)}
              leftIcon={<CalendarDays className="size-4" aria-hidden="true" />}
            />
            <Select
              label="Nouveau créneau"
              value={rescheduleTime}
              onChange={(event) => setRescheduleTime(event.target.value)}
              options={VISIT_TIME_SLOTS.map((slot) => ({ value: slot.value, label: slot.label }))}
            />
          </div>
          <Textarea
            label="Motif du report (facultatif)"
            rows={3}
            value={rescheduleNote}
            onChange={(event) => setRescheduleNote(event.target.value)}
            placeholder="Ex. : le propriétaire n’est pas disponible le matin. Merci de confirmer votre disponibilité."
            maxLength={400}
          />
          {rescheduleError && <InlineError>{rescheduleError}</InlineError>}
          <p className="text-[0.78rem] leading-relaxed text-ink/50">
            La demande passera au statut « Reportée ». Le locataire devra alors se manifester pour
            confirmer le nouveau créneau.
          </p>
        </div>
      </Modal>

      {/* Réaffectation (admin) */}
      <Modal
        open={reassignOpen}
        onClose={() => {
          if (!reassign.isPending) setReassignOpen(false);
        }}
        title="Réaffecter la visite"
        description={`Confiez le suivi de cette demande à un autre agent actif. Agent actuel : ${agentName}.`}
        size="md"
        closeOnBackdrop={!reassign.isPending}
        hideCloseButton={reassign.isPending}
        footer={
          <>
            <Button variant="outline" onClick={() => setReassignOpen(false)} disabled={reassign.isPending}>
              Annuler
            </Button>
            <Button onClick={() => void handleReassign()} loading={reassign.isPending}>
              Réaffecter la visite
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Select
            label="Nouvel agent en charge"
            value={reassignAgentId}
            onChange={(event) => setReassignAgentId(event.target.value)}
            placeholder="Choisir un agent"
            disabled={agentsQuery.isLoading}
            options={availableAgents.map((agent) => ({
              value: agent.id,
              label: `${agent.first_name} ${agent.last_name}${agent.agency_name ? ` — ${agent.agency_name}` : ''}`,
            }))}
            hint="Seuls les agents actifs peuvent être affectés."
          />
          {!agentsQuery.isLoading && availableAgents.length === 0 && (
            <p className="text-sm text-ink/55">Aucun autre agent actif n’est disponible.</p>
          )}
          <Textarea
            label="Note interne (facultatif)"
            rows={2}
            value={reassignNote}
            onChange={(event) => setReassignNote(event.target.value)}
            placeholder="Ex. : agent en congé, merci de reprendre le suivi."
            maxLength={400}
          />
          {reassignError && <InlineError>{reassignError}</InlineError>}
        </div>
      </Modal>
    </article>
  );
}
