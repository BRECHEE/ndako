import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertTriangle,
  Check,
  ImagePlus,
  Info,
  Link2,
  Lock,
  Plus,
  Save,
  Send,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/common/Button';
import { InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { Toggle } from '@/components/common/Toggle';
import { PropertyImage } from '@/components/property/PropertyImage';
import { PHOTO_LIBRARY } from '@/data/media';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { isValidHttpUrl, phoneField } from '@/utils/validators';
import { CONDITION_LABELS, PROPERTY_TYPE_LABELS } from '@/utils/labels';
import { GENERAL_CONDITIONS, PROPERTY_TYPES, type Property, type PropertyInput } from '@/types/property';

const propertyFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, 'Le titre doit contenir au moins 10 caractères.')
    .max(120, 'Le titre ne doit pas dépasser 120 caractères.'),
  description: z
    .string()
    .trim()
    .min(40, 'La description doit contenir au moins 40 caractères.')
    .max(2500, 'La description ne doit pas dépasser 2 500 caractères.'),
  property_type: z.enum(['chambre', 'studio', 'appartement', 'maison', 'villa'], {
    error: 'Choisissez un type de logement.',
  }),
  neighborhood_id: z.string().min(1, 'Choisissez un quartier.'),
  general_condition: z.enum(['new', 'good', 'fair', 'to_renovate'], {
    error: 'Choisissez l’état général du logement.',
  }),
  monthly_price: z
    .number({ error: 'Indiquez un loyer mensuel valide.' })
    .min(10000, 'Le loyer mensuel minimum accepté est de 10 000 FCFA.')
    .max(50000000, 'Le loyer indiqué est trop élevé.'),
  surface_area: z
    .number({ error: 'Indiquez une surface valide.' })
    .min(5, 'La surface minimale est de 5 m².')
    .max(10000, 'La surface indiquée est trop élevée.'),
  bedrooms: z
    .number({ error: 'Indiquez le nombre de chambres.' })
    .int('Nombre entier attendu.')
    .min(1, 'Le logement doit comporter au moins une chambre.')
    .max(30, 'Nombre de chambres trop élevé.'),
  bathrooms: z
    .number({ error: 'Indiquez le nombre de salles de bain.' })
    .int('Nombre entier attendu.')
    .min(1, 'Le logement doit comporter au moins une salle de bain.')
    .max(30, 'Nombre de salles de bain trop élevé.'),
  living_rooms: z
    .number({ error: 'Indiquez le nombre de séjours (0 si aucun).' })
    .int('Nombre entier attendu.')
    .min(0, 'Le nombre de séjours ne peut pas être négatif.')
    .max(20, 'Nombre de séjours trop élevé.'),
  water_available: z.boolean(),
  electricity_available: z.boolean(),
  parking_available: z.boolean(),
  photos: z
    .array(
      z.object({
        id: z.string(),
        url: z.string().refine(isValidHttpUrl, 'URL de photo invalide.'),
      }),
    )
    .min(1, 'Ajoutez au moins une photo pour illustrer le logement.')
    .max(10, 'Une annonce ne peut pas contenir plus de 10 photos.'),
  owner: z.object({
    full_name: z
      .string()
      .trim()
      .min(3, 'Le nom du propriétaire doit contenir au moins 3 caractères.')
      .max(80, 'Le nom du propriétaire est trop long.'),
    phone: phoneField,
  }),
});

type PropertyFormValues = z.infer<typeof propertyFormSchema>;

interface PropertyFormProps {
  mode: 'create' | 'edit';
  initialProperty?: Property;
  onSubmit: (input: PropertyInput) => Promise<void>;
  /** Enregistre puis soumet immédiatement l'annonce à validation (brouillons uniquement). */
  onSubmitAndSubmit?: (input: PropertyInput) => Promise<void>;
  submitting?: boolean;
  serverError?: string | null;
}

const MAX_PHOTOS = 10;

function toPropertyInput(values: PropertyFormValues): PropertyInput {
  return {
    title: values.title,
    description: values.description,
    property_type: values.property_type,
    neighborhood_id: values.neighborhood_id,
    general_condition: values.general_condition,
    monthly_price: Math.round(values.monthly_price),
    surface_area: Math.round(values.surface_area),
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    living_rooms: values.living_rooms,
    water_available: values.water_available,
    electricity_available: values.electricity_available,
    parking_available: values.parking_available,
    photos: values.photos.map((photo) => ({ id: photo.id, url: photo.url })),
    owner: { full_name: values.owner.full_name, phone: values.owner.phone },
  };
}

export function PropertyForm({
  mode,
  initialProperty,
  onSubmit,
  onSubmitAndSubmit,
  submitting = false,
  serverError,
}: PropertyFormProps) {
  const { data: neighborhoods } = useNeighborhoods();
  const [customUrl, setCustomUrl] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: initialProperty
      ? {
          title: initialProperty.title,
          description: initialProperty.description,
          property_type: initialProperty.property_type,
          neighborhood_id: initialProperty.neighborhood_id,
          general_condition: initialProperty.general_condition,
          monthly_price: initialProperty.monthly_price,
          surface_area: initialProperty.surface_area,
          bedrooms: initialProperty.bedrooms,
          bathrooms: initialProperty.bathrooms,
          living_rooms: initialProperty.living_rooms,
          water_available: initialProperty.water_available,
          electricity_available: initialProperty.electricity_available,
          parking_available: initialProperty.parking_available,
          photos: initialProperty.photos.map((photo) => ({ id: photo.id, url: photo.url })),
          owner: {
            full_name: initialProperty.owner.full_name,
            phone: initialProperty.owner.phone,
          },
        }
      : {
          title: '',
          description: '',
          property_type: 'appartement',
          neighborhood_id: '',
          general_condition: 'good',
          bedrooms: 1,
          bathrooms: 1,
          living_rooms: 1,
          water_available: true,
          electricity_available: true,
          parking_available: false,
          photos: [],
          owner: { full_name: '', phone: '' },
        },
  });

  const { fields, append, remove, swap } = useFieldArray({
    control,
    name: 'photos',
    keyName: 'fieldKey',
  });

  const photoListError = (errors.photos as { message?: string } | undefined)?.message;

  const toggleLibraryPhoto = (item: { id: string; url: string }) => {
    const existing = fields.findIndex((field) => field.url === item.url);
    if (existing >= 0) {
      remove(existing);
      setPhotoError(null);
      return;
    }
    if (fields.length >= MAX_PHOTOS) {
      setPhotoError(`Vous pouvez ajouter jusqu’à ${MAX_PHOTOS} photos par annonce.`);
      return;
    }
    setPhotoError(null);
    append({ id: `lib_${item.id}_${Date.now()}`, url: item.url });
  };

  const handleAddCustomUrl = () => {
    const url = customUrl.trim();
    if (!isValidHttpUrl(url)) {
      setPhotoError('Saisissez une URL d’image valide commençant par http:// ou https://.');
      return;
    }
    if (fields.some((field) => field.url === url)) {
      setPhotoError('Cette photo est déjà sélectionnée.');
      return;
    }
    if (fields.length >= MAX_PHOTOS) {
      setPhotoError(`Vous pouvez ajouter jusqu’à ${MAX_PHOTOS} photos par annonce.`);
      return;
    }
    append({ id: `url_${Date.now()}`, url });
    setCustomUrl('');
    setPhotoError(null);
  };

  const submit = handleSubmit(async (values) => {
    await onSubmit(toPropertyInput(values));
  });

  const submitAndSubmit = handleSubmit(async (values) => {
    if (!onSubmitAndSubmit) return;
    await onSubmitAndSubmit(toPropertyInput(values));
  });

  const canSubmitNow =
    Boolean(onSubmitAndSubmit) &&
    (!initialProperty ||
      (initialProperty.availability_status === 'draft' &&
        initialProperty.verification_status === 'unverified'));

  const rejectedDraft =
    initialProperty?.availability_status === 'draft' &&
    initialProperty.verification_status === 'rejected';

  const neighborhoodOptions = (neighborhoods ?? []).map((item) => ({
    value: item.id,
    label: `${item.name} — ${item.commune}`,
  }));

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-6" noValidate>
      {initialProperty?.verification_status === 'rejected' && initialProperty.rejection_reason && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-500" aria-hidden="true" />
          <div>
            <p className="font-semibold">Motif du rejet de l’administration</p>
            <p className="mt-1 leading-relaxed text-red-700/85">{initialProperty.rejection_reason}</p>
            <p className="mt-1.5 text-[0.8rem] text-red-700/75">
              Corrigez les points ci-dessus, puis enregistrez et soumettez à nouveau l’annonce.
            </p>
          </div>
        </div>
      )}

      {initialProperty?.availability_status === 'pending' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-4 py-3.5 text-sm text-amber-900">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            Cette annonce est en attente de validation. Vos modifications seront visibles par
            l’administrateur au moment de son examen.
          </p>
        </div>
      )}

      {/* 1. Informations générales */}
      <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5">
          <p className="eyebrow">Étape 1</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-primary-900">Informations générales</h2>
          <p className="mt-1 text-sm text-ink/55">
            Un titre clair et une description détaillée aident les locataires à se projeter.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <Input
            label="Titre de l’annonce"
            required
            placeholder="Ex. : Appartement lumineux 3 pièces à Moungali"
            hint="Entre 10 et 120 caractères. Précisez le type de bien et le quartier."
            error={errors.title?.message}
            {...register('title')}
          />

          <Textarea
            label="Description"
            required
            rows={6}
            placeholder="Décrivez le logement : pièces, équipements, environnement, conditions d’accès, points forts…"
            hint="40 caractères minimum. Plus votre description est précise, plus vite elle sera validée."
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Controller
              control={control}
              name="property_type"
              render={({ field }) => (
                <Select
                  label="Type de logement"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  options={PROPERTY_TYPES.map((type) => ({
                    value: type,
                    label: PROPERTY_TYPE_LABELS[type],
                  }))}
                  error={errors.property_type?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="neighborhood_id"
              render={({ field }) => (
                <Select
                  label="Quartier"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  placeholder="Choisir un quartier"
                  options={neighborhoodOptions}
                  error={errors.neighborhood_id?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="general_condition"
              render={({ field }) => (
                <Select
                  label="État général"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  options={GENERAL_CONDITIONS.map((condition) => ({
                    value: condition,
                    label: CONDITION_LABELS[condition],
                  }))}
                  error={errors.general_condition?.message}
                />
              )}
            />
          </div>
        </div>
      </section>

      {/* 2. Caractéristiques */}
      <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5">
          <p className="eyebrow">Étape 2</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-primary-900">
            Caractéristiques, loyer et équipements
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Loyer mensuel (FCFA)"
            required
            type="number"
            min={10000}
            step={5000}
            inputMode="numeric"
            placeholder="Ex. : 220000"
            error={errors.monthly_price?.message}
            {...register('monthly_price', { valueAsNumber: true })}
          />
          <Input
            label="Surface (m²)"
            required
            type="number"
            min={5}
            step={1}
            inputMode="numeric"
            placeholder="Ex. : 88"
            error={errors.surface_area?.message}
            {...register('surface_area', { valueAsNumber: true })}
          />
          <div className="hidden lg:block" aria-hidden="true" />
          <Input
            label="Chambres"
            required
            type="number"
            min={1}
            max={30}
            step={1}
            inputMode="numeric"
            error={errors.bedrooms?.message}
            {...register('bedrooms', { valueAsNumber: true })}
          />
          <Input
            label="Salles de bain"
            required
            type="number"
            min={1}
            max={30}
            step={1}
            inputMode="numeric"
            error={errors.bathrooms?.message}
            {...register('bathrooms', { valueAsNumber: true })}
          />
          <Input
            label="Séjours / salons"
            required
            type="number"
            min={0}
            max={20}
            step={1}
            inputMode="numeric"
            hint="Indiquez 0 pour une chambre ou un studio sans séjour séparé."
            error={errors.living_rooms?.message}
            {...register('living_rooms', { valueAsNumber: true })}
          />
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-primary-900">Équipements disponibles</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  name: 'water_available',
                  label: 'Eau courante',
                  description: 'Arrivée d’eau fonctionnelle dans le logement.',
                },
                {
                  name: 'electricity_available',
                  label: 'Électricité',
                  description: 'Raccordement électrique opérationnel.',
                },
                {
                  name: 'parking_available',
                  label: 'Parking',
                  description: 'Place de stationnement privative ou clôturée.',
                },
              ] as const
            ).map((item) => (
              <Controller
                key={item.name}
                control={control}
                name={item.name}
                render={({ field }) => (
                  <div className="rounded-2xl border border-line bg-background/50 px-4 py-3.5">
                    <Toggle
                      checked={field.value}
                      onChange={field.onChange}
                      label={item.label}
                      description={item.description}
                    />
                  </div>
                )}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Photos */}
      <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5">
          <p className="eyebrow">Étape 3</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-primary-900">Photos du logement</h2>
          <p className="mt-1 text-sm text-ink/55">
            Sélectionnez jusqu’à {MAX_PHOTOS} photos dans la photothèque de démonstration ou ajoutez
            une URL d’image. La première photo sert de couverture.
          </p>
        </div>

        {fields.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-primary-900">
              Photos sélectionnées ({fields.length}/{MAX_PHOTOS})
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {fields.map((field, index) => (
                <div
                  key={field.fieldKey}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-background/50 p-2.5"
                >
                  <div className="h-18 w-24 shrink-0 overflow-hidden rounded-xl bg-primary-100">
                    <PropertyImage src={field.url} alt={`Photo ${index + 1}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-primary-900">
                      {index === 0 ? 'Photo de couverture' : `Photo ${index + 1}`}
                    </p>
                    <p className="truncate text-[0.72rem] text-ink/45">{field.url}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => swap(0, index)}
                          className="inline-flex items-center gap-1 rounded-lg border border-primary-900/10 bg-white px-2 py-1 text-[0.72rem] font-semibold text-primary-800 transition-colors hover:border-primary-900/25 hover:bg-primary-50"
                        >
                          <Star className="size-3.5" aria-hidden="true" />
                          Mettre en couverture
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-100 bg-white px-2 py-1 text-[0.72rem] font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Retirer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(photoError || photoListError) && (
          <p className="mb-3 flex items-center gap-1.5 text-[0.8rem] font-medium text-red-600" role="alert">
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            {photoError ?? photoListError}
          </p>
        )}

        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-900">
            <ImagePlus className="size-4 text-secondary-600" aria-hidden="true" />
            Photothèque (démonstration)
          </h3>
          <p className="mt-1 text-[0.78rem] text-ink/50">
            Cliquez sur une photo pour l’ajouter ou la retirer de l’annonce.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {PHOTO_LIBRARY.map((item) => {
              const selected = fields.some((field) => field.url === item.url);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLibraryPhoto(item)}
                  aria-pressed={selected}
                  title={item.label}
                  className={`group relative aspect-[4/3] overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-white transition-all ${
                    selected
                      ? 'ring-primary-800'
                      : 'ring-transparent hover:ring-primary-900/20'
                  }`}
                >
                  <PropertyImage
                    src={item.url}
                    alt={item.label}
                    className={`transition-transform duration-300 group-hover:scale-105 ${
                      selected ? '' : 'opacity-90'
                    }`}
                  />
                  <span
                    className={`absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full border transition-colors ${
                      selected
                        ? 'border-primary-800 bg-primary-800 text-white'
                        : 'border-white/70 bg-primary-950/30 text-transparent backdrop-blur-sm group-hover:bg-primary-950/50'
                    }`}
                    aria-hidden="true"
                  >
                    {selected ? <Check className="size-3" strokeWidth={3} /> : <Plus className="size-3" />}
                  </span>
                  <span className="sr-only">
                    {selected ? `Retirer : ${item.label}` : `Ajouter : ${item.label}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-background/50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary-900">
            <Link2 className="size-4 text-secondary-600" aria-hidden="true" />
            Ajouter une photo par URL
          </p>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <Input
              containerClassName="flex-1"
              aria-label="URL de la photo"
              placeholder="https://exemple.cg/photo-cuisine.jpg"
              value={customUrl}
              onChange={(event) => {
                setCustomUrl(event.target.value);
                setPhotoError(null);
              }}
            />
            <Button
              variant="outline"
              onClick={handleAddCustomUrl}
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
              className="shrink-0"
            >
              Ajouter la photo
            </Button>
          </div>
          <p className="mt-2 text-[0.76rem] text-ink/45">
            Démonstration : l’URL doit pointer vers une image accessible publiquement (http ou https).
          </p>
        </div>
      </section>

      {/* 4. Propriétaire */}
      <section className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Étape 4</p>
            <h2 className="mt-2 font-display text-xl font-semibold text-primary-900">
              Coordonnées du propriétaire
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              Nécessaires au suivi du dossier par l’agence et l’administration.
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 py-1.5 text-[0.7rem] font-semibold text-accent-800 sm:inline-flex">
            <Lock className="size-3.5" aria-hidden="true" />
            Données confidentielles
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom complet du propriétaire"
            required
            placeholder="Ex. : Mme Antoinette Makosso"
            error={errors.owner?.full_name?.message}
            {...register('owner.full_name')}
          />
          <Input
            label="Téléphone du propriétaire"
            required
            type="tel"
            placeholder="06 123 4567"
            error={errors.owner?.phone?.message}
            {...register('owner.phone')}
          />
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent-200/70 bg-accent-50/70 px-3.5 py-3 text-[0.82rem] leading-relaxed text-ink/70">
          <Lock className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
          <p>
            Ces informations ne sont <strong>jamais affichées sur la fiche publique</strong> : elles
            sont retirées de la projection publique de l’annonce et réservées à l’agent en charge et
            à l’administration.
          </p>
        </div>
      </section>

      {serverError && <InlineError>{serverError}</InlineError>}

      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-primary-900/8 bg-white/80 p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-[0.78rem] leading-relaxed text-ink/50">
          <Info className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
          {mode === 'create'
            ? 'L’annonce est enregistrée en brouillon, puis soumise à validation par un administrateur.'
            : 'Chaque modification importante est enregistrée dans le journal d’activité.'}
        </p>
        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-end">
          <Link to="/agent/properties" className={buttonStyles({ variant: 'outline' })}>
            <X className="size-4" aria-hidden="true" />
            Annuler
          </Link>
          <Button
            type="submit"
            variant={canSubmitNow || rejectedDraft ? 'outline' : 'primary'}
            loading={submitting}
            disabled={submitting}
            leftIcon={<Save className="size-4" aria-hidden="true" />}
          >
            {mode === 'create' ? 'Enregistrer le brouillon' : 'Enregistrer les modifications'}
          </Button>
          {canSubmitNow && (
            <Button
              type="button"
              loading={submitting}
              onClick={() => void submitAndSubmit()}
              leftIcon={<Send className="size-4" aria-hidden="true" />}
            >
              {rejectedDraft ? 'Enregistrer et re-soumettre' : 'Enregistrer et soumettre'}
            </Button>
          )}
          {rejectedDraft && (
            <Button
              type="button"
              loading={submitting}
              onClick={() => void submitAndSubmit()}
              leftIcon={<Send className="size-4" aria-hidden="true" />}
            >
              Corriger et re-soumettre
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
