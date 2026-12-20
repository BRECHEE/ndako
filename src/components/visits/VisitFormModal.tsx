import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarDays, Info, Phone, Send } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { PropertyImage } from '@/components/property/PropertyImage';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useCreateVisit } from '@/hooks/useVisits';
import { dateInDays } from '@/data/seedHelpers';
import { formatCurrency } from '@/utils/formatCurrency';
import { isFutureDate, toDateInputValue, addDays } from '@/utils/formatDate';
import { phoneField } from '@/utils/validators';
import { VISIT_TIME_SLOTS } from '@/types/visit';
import type { PublicProperty } from '@/types/property';

const visitFormSchema = z.object({
  preferred_date: z
    .string()
    .min(1, 'Choisissez une date de visite.')
    .refine((value) => isFutureDate(value), 'La date doit être au moins le lendemain d’aujourd’hui.'),
  preferred_time: z
    .string()
    .min(1, 'Choisissez un créneau horaire.')
    .refine(
      (value) => VISIT_TIME_SLOTS.some((slot) => slot.value === value),
      'Merci de choisir un créneau proposé.',
    ),
  contact_phone: phoneField,
  message: z.string().max(500, 'Le message ne doit pas dépasser 500 caractères.'),
});

type VisitFormValues = z.infer<typeof visitFormSchema>;

interface VisitFormModalProps {
  open: boolean;
  onClose: () => void;
  property: PublicProperty;
  neighborhoodName?: string;
}

export function VisitFormModal({ open, onClose, property, neighborhoodName }: VisitFormModalProps) {
  const { user } = useAuth();
  const toast = useToast();
  const createVisit = useCreateVisit();
  const [rootError, setRootError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<VisitFormValues>({
    resolver: zodResolver(visitFormSchema),
    defaultValues: {
      preferred_date: '',
      preferred_time: '',
      contact_phone: user?.phone ?? '',
      message: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setRootError(null);
    reset({
      preferred_date: dateInDays(2),
      preferred_time: '10:00',
      contact_phone: user?.phone ?? '',
      message: '',
    });
  }, [open, user, reset]);

  const tomorrow = toDateInputValue(addDays(new Date(), 1));
  const cover = property.photos[0]?.url ?? null;

  const onSubmit = handleSubmit(async (values) => {
    if (!user) {
      setRootError('Votre session a expiré. Reconnectez-vous pour envoyer une demande.');
      return;
    }
    setRootError(null);
    try {
      await createVisit.mutateAsync({
        actor: user,
        input: {
          property_id: property.id,
          preferred_date: values.preferred_date,
          preferred_time: values.preferred_time,
          contact_phone: values.contact_phone,
          message: values.message.trim() || undefined,
        },
      });
      toast.success(
        'Demande de visite envoyée',
        'L’agent en charge du logement va examiner votre demande. Suivez-la depuis « Mes visites ».',
      );
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Impossible d’envoyer la demande.';
      setRootError(message);
      toast.error('Demande non envoyée', message);
    }
  });

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title="Demander une visite"
      description="Choisissez le créneau qui vous convient : l’agent responsable du logement vous répondra."
      size="lg"
      closeOnBackdrop={!isSubmitting}
      hideCloseButton={isSubmitting}
    >
      <div className="mb-5 flex items-center gap-3.5 rounded-2xl border border-primary-900/8 bg-primary-50/50 p-3">
        <div className="h-18 w-24 shrink-0 overflow-hidden rounded-xl bg-primary-100">
          <PropertyImage src={cover} alt={property.title} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold text-primary-900">{property.title}</p>
          <p className="mt-0.5 truncate text-[0.78rem] text-ink/55">
            {neighborhoodName ?? 'Brazzaville'} · {property.reference}
          </p>
          <p className="mt-1 text-sm font-semibold text-primary-800">
            {formatCurrency(property.monthly_price)}
            <span className="font-sans text-[0.7rem] font-medium text-ink/45"> /mois</span>
          </p>
        </div>
      </div>

      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Date souhaitée"
            type="date"
            min={tomorrow}
            required
            leftIcon={<CalendarDays className="size-4" aria-hidden="true" />}
            error={errors.preferred_date?.message}
            {...register('preferred_date')}
          />
          <Controller
            control={control}
            name="preferred_time"
            render={({ field }) => (
              <Select
                label="Créneau horaire"
                required
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                options={VISIT_TIME_SLOTS.map((slot) => ({ value: slot.value, label: slot.label }))}
                placeholder="Choisir un créneau"
                error={errors.preferred_time?.message}
              />
            )}
          />
        </div>

        <Input
          label="Téléphone de contact"
          type="tel"
          required
          placeholder="06 123 4567"
          leftIcon={<Phone className="size-4" aria-hidden="true" />}
          hint="Numéro congolais : 06 123 4567 ou +242 06 123 4567."
          error={errors.contact_phone?.message}
          {...register('contact_phone')}
        />

        <Textarea
          label="Message à l’agent (facultatif)"
          rows={3}
          placeholder="Précisez vos disponibilités, le nombre de personnes, une question sur le logement…"
          hint="500 caractères maximum."
          error={errors.message?.message}
          {...register('message')}
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-secondary-100 bg-secondary-50/70 px-3.5 py-3 text-[0.8rem] leading-relaxed text-secondary-900">
          <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
          <span>
            La demande est gratuite et sans engagement. Le logement reste louable tant que le bail
            n’est pas signé. Les données sont fictives (démonstration).
          </span>
        </div>

        {rootError && <InlineError>{rootError}</InlineError>}

        <div className="mt-1 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            leftIcon={<Send className="size-4" aria-hidden="true" />}
          >
            Envoyer la demande
          </Button>
        </div>
      </form>
    </Modal>
  );
}
