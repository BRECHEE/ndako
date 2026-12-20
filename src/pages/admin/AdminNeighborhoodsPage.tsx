import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  ImageIcon,
  Link2,
  MapPin,
  MapPinned,
  Pencil,
  Plus,
  Search,
  SearchX,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState, InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { PageHeader } from '@/components/common/PageHeader';
import { Textarea } from '@/components/common/Textarea';
import { Toggle } from '@/components/common/Toggle';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  useCreateNeighborhood,
  useDeleteNeighborhood,
  useNeighborhoods,
  useUpdateNeighborhood,
} from '@/hooks/useNeighborhoods';
import { CITY_IMAGES, NEIGHBORHOOD_IMAGES } from '@/data/media';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateShort } from '@/utils/formatDate';
import { isValidHttpUrl } from '@/utils/validators';
import type { NeighborhoodInput, NeighborhoodWithStats } from '@/types/neighborhood';

const PRESET_IMAGES = [
  ...Object.values(NEIGHBORHOOD_IMAGES).map((image) => image.url),
  CITY_IMAGES.corniche.url,
  CITY_IMAGES.aerial.url,
];

const neighborhoodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Le nom du quartier doit contenir au moins 3 caractères.')
    .max(40, 'Le nom du quartier ne doit pas dépasser 40 caractères.'),
  commune: z
    .string()
    .trim()
    .min(3, 'La commune est obligatoire (3 caractères minimum).')
    .max(40, 'Le nom de la commune est trop long.'),
  description: z
    .string()
    .trim()
    .min(20, 'La description doit contenir au moins 20 caractères.')
    .max(600, 'La description ne doit pas dépasser 600 caractères.'),
  image_url: z
    .string()
    .trim()
    .min(1, 'L’URL de l’image illustrative est requise.')
    .refine(isValidHttpUrl, 'L’image illustrative doit être une URL valide (http ou https).'),
  is_popular: z.boolean(),
  highlights: z
    .string()
    .trim()
    .refine(
      (value) =>
        value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean).length <= 5,
      'Indiquez au maximum 5 points forts, séparés par des virgules.',
    ),
});

type NeighborhoodFormValues = z.infer<typeof neighborhoodSchema>;

const EMPTY_FORM: NeighborhoodFormValues = {
  name: '',
  commune: '',
  description: '',
  image_url: PRESET_IMAGES[0] ?? '',
  is_popular: false,
  highlights: '',
};

function parseHighlights(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

export function AdminNeighborhoodsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const neighborhoodsQuery = useNeighborhoods();
  const createNeighborhood = useCreateNeighborhood();
  const updateNeighborhood = useUpdateNeighborhood();
  const deleteNeighborhood = useDeleteNeighborhood();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<NeighborhoodWithStats | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NeighborhoodWithStats | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NeighborhoodFormValues>({
    resolver: zodResolver(neighborhoodSchema),
    defaultValues: EMPTY_FORM,
  });

  const imageUrl = watch('image_url');
  const isPopular = watch('is_popular');

  const allNeighborhoods = useMemo(() => neighborhoodsQuery.data ?? [], [neighborhoodsQuery.data]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return allNeighborhoods;
    return allNeighborhoods.filter((item) =>
      [item.name, item.commune, item.description].join(' ').toLowerCase().includes(needle),
    );
  }, [allNeighborhoods, search]);

  const totalAvailable = allNeighborhoods.reduce((sum, item) => sum + item.available_properties, 0);
  const popularCount = allNeighborhoods.filter((item) => item.is_popular).length;
  const emptyNeighborhoods = allNeighborhoods.filter((item) => item.total_properties === 0).length;

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (neighborhood: NeighborhoodWithStats) => {
    setEditing(neighborhood);
    setFormError(null);
    reset({
      name: neighborhood.name,
      commune: neighborhood.commune,
      description: neighborhood.description,
      image_url: neighborhood.image_url,
      is_popular: neighborhood.is_popular,
      highlights: neighborhood.highlights.join(', '),
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    if (isSubmitting) return;
    setFormOpen(false);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!user) return;
    setFormError(null);
    const input: NeighborhoodInput = {
      name: values.name,
      commune: values.commune,
      description: values.description,
      image_url: values.image_url,
      is_popular: values.is_popular,
      highlights: parseHighlights(values.highlights),
    };
    try {
      if (editing) {
        await updateNeighborhood.mutateAsync({ actor: user, id: editing.id, input });
        toast.success(
          'Quartier mis à jour',
          `Les informations de « ${values.name.trim()} » sont à jour sur tout le site.`,
        );
      } else {
        await createNeighborhood.mutateAsync({ actor: user, input });
        toast.success(
          'Quartier ajouté',
          `« ${values.name.trim()} » est désormais disponible dans le catalogue, les filtres et les formulaires d’annonce.`,
        );
      }
      setFormOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'L’enregistrement a échoué.';
      setFormError(message);
    }
  });

  const handleDelete = async () => {
    if (!user || !deleteTarget) return;
    try {
      await deleteNeighborhood.mutateAsync({ actor: user, id: deleteTarget.id });
      toast.success('Quartier supprimé', `« ${deleteTarget.name} » a été retiré du catalogue.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        'Suppression impossible',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration · Référentiel"
        title="Quartiers de Brazzaville"
        description="Le catalogue des quartiers alimente les pages publiques, les filtres de recherche et le formulaire de création d’annonce. Ajoutez, modifiez ou retirez un quartier : les compteurs de logements sont calculés automatiquement à partir des annonces."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
            Ajouter un quartier
          </Button>
        }
      />

      {/* Indicateurs + recherche */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex items-center gap-3.5 rounded-2xl border border-primary-900/8 bg-white p-4 shadow-soft">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-800">
            <MapPinned className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-primary-900">
              {allNeighborhoods.length}
            </p>
            <p className="mt-1 text-[0.76rem] font-medium text-ink/50">Quartiers référencés</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-primary-900/8 bg-white p-4 shadow-soft">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-50 text-accent-700">
            <Star className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-primary-900">
              {popularCount}
            </p>
            <p className="mt-1 text-[0.76rem] font-medium text-ink/50">Mis en avant (populaires)</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-primary-900/8 bg-white p-4 shadow-soft">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary-50 text-secondary-700">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-primary-900">
              {totalAvailable}
            </p>
            <p className="mt-1 text-[0.76rem] font-medium text-ink/50">
              Logements publiés · {emptyNeighborhoods} quartier(s) sans annonce
            </p>
          </div>
        </div>
        <div className="flex items-center rounded-2xl border border-primary-900/8 bg-white p-3 shadow-soft">
          <Input
            containerClassName="w-full"
            aria-label="Rechercher un quartier"
            placeholder="Rechercher un quartier ou une commune…"
            leftIcon={<Search className="size-4" aria-hidden="true" />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {/* Liste */}
      {neighborhoodsQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white">
              <div className="skeleton h-36 rounded-none" />
              <div className="space-y-2.5 p-5">
                <div className="skeleton h-5 w-1/2 rounded-full" />
                <div className="skeleton h-3.5 w-full rounded-full" />
                <div className="skeleton h-3.5 w-4/5 rounded-full" />
                <div className="skeleton h-9 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : neighborhoodsQuery.isError ? (
        <ErrorState
          title="Impossible de charger les quartiers"
          message="Une erreur est survenue lors de la récupération du référentiel des quartiers."
          onRetry={() => void neighborhoodsQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={search.trim() ? SearchX : MapPinned}
          title={search.trim() ? 'Aucun quartier ne correspond à votre recherche' : 'Aucun quartier référencé'}
          description={
            search.trim()
              ? 'Essayez avec un autre nom de quartier ou de commune.'
              : 'Ajoutez un premier quartier pour alimenter le catalogue et les filtres publics.'
          }
          action={
            search.trim() ? (
              <Button variant="outline" onClick={() => setSearch('')}>
                Effacer la recherche
              </Button>
            ) : (
              <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
                Ajouter un quartier
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((neighborhood) => {
            const blocked = neighborhood.total_properties > 0;
            return (
              <article
                key={neighborhood.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-soft"
              >
                <div className="relative h-36 bg-primary-50">
                  <img
                    src={neighborhood.image_url}
                    alt={`Quartier ${neighborhood.name} — photo illustrative`}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-950/75 via-primary-950/10 to-transparent" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                    <div className="min-w-0">
                      <p className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-accent-300">
                        {neighborhood.commune}
                      </p>
                      <h2 className="truncate font-display text-xl font-semibold">{neighborhood.name}</h2>
                    </div>
                    {neighborhood.is_popular && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-400/95 px-2.5 py-1 text-[0.66rem] font-bold text-primary-950">
                        <Sparkles className="size-3" aria-hidden="true" />
                        Populaire
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="line-clamp-2 text-[0.84rem] leading-relaxed text-ink/60">
                    {neighborhood.description}
                  </p>

                  {neighborhood.highlights.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {neighborhood.highlights.slice(0, 3).map((highlight) => (
                        <Badge key={highlight} tone="neutral">
                          {highlight}
                        </Badge>
                      ))}
                      {neighborhood.highlights.length > 3 && (
                        <Badge tone="outline">+{neighborhood.highlights.length - 3}</Badge>
                      )}
                    </div>
                  )}

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-primary-900/8 bg-primary-50/40 p-3 text-sm">
                    <div>
                      <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                        Publiés
                      </dt>
                      <dd className="mt-0.5 font-semibold text-primary-900">
                        {neighborhood.available_properties}
                        <span className="font-normal text-ink/45"> / {neighborhood.total_properties} annonces</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink/45">
                        Loyer minimum
                      </dt>
                      <dd className="mt-0.5 font-semibold text-primary-900">
                        {neighborhood.min_price !== null ? (
                          <>
                            {formatCurrency(neighborhood.min_price)}
                            <span className="font-normal text-ink/45"> /mois</span>
                          </>
                        ) : (
                          <span className="font-normal text-ink/45">—</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <p className="text-[0.72rem] text-ink/40">
                      Mis à jour le {formatDateShort(neighborhood.updated_at)}
                    </p>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(neighborhood)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary-800/15 bg-white px-3 text-[0.78rem] font-semibold text-primary-900 transition-colors hover:border-primary-800/30 hover:bg-primary-50"
                        aria-label={`Modifier le quartier ${neighborhood.name}`}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(neighborhood)}
                        disabled={blocked}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-[0.78rem] font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-primary-900/8 disabled:text-ink/30 disabled:hover:bg-white"
                        aria-label={
                          blocked
                            ? `Suppression impossible : ${neighborhood.total_properties} logement(s) rattaché(s)`
                            : `Supprimer le quartier ${neighborhood.name}`
                        }
                        title={
                          blocked
                            ? `${neighborhood.total_properties} logement(s) rattaché(s) : suppression impossible`
                            : 'Supprimer ce quartier'
                        }
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Supprimer
                      </button>
                    </div>
                  </div>
                  {blocked && (
                    <p className="mt-2 text-[0.72rem] leading-relaxed text-ink/40">
                      Suppression impossible tant que {neighborhood.total_properties} logement
                      {neighborhood.total_properties > 1 ? 's y sont rattachés' : ' y est rattaché'}.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl border border-primary-900/8 bg-white/70 px-4 py-3 text-[0.8rem] leading-relaxed text-ink/50">
        Bon à savoir : un quartier rattaché à au moins une annonce (publiée ou non) ne peut pas être
        supprimé afin de préserver l’intégrité des données. Vous pouvez néanmoins le modifier ou le
        retirer des quartiers populaires. Les photos de quartiers sont illustratives.
      </p>

      {/* Formulaire création / édition */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Modifier le quartier' : 'Ajouter un quartier'}
        description={
          editing
            ? `Les modifications s’appliqueront immédiatement aux pages publiques et aux annonces liées à « ${editing.name} ».`
            : 'Le nouveau quartier sera proposé dans les filtres publics et le formulaire des agents.'
        }
        size="lg"
        closeOnBackdrop={!isSubmitting}
        hideCloseButton={isSubmitting}
        icon={
          <span className="grid size-10 place-items-center rounded-2xl bg-primary-50 text-primary-800">
            {editing ? <Pencil className="size-5" aria-hidden="true" /> : <MapPin className="size-5" aria-hidden="true" />}
          </span>
        }
        footer={
          <>
            <Button variant="outline" onClick={closeForm} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="neighborhood-form"
              loading={isSubmitting}
              leftIcon={editing ? <Pencil className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
            >
              {editing ? 'Enregistrer les modifications' : 'Ajouter le quartier'}
            </Button>
          </>
        }
      >
        <form
          id="neighborhood-form"
          onSubmit={(event) => void onSubmit(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nom du quartier"
              required
              placeholder="Ex. : Bacongo"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Commune"
              required
              placeholder="Ex. : 2e arrondissement"
              leftIcon={<MapPin className="size-4" aria-hidden="true" />}
              error={errors.commune?.message}
              {...register('commune')}
            />
          </div>

          <Textarea
            label="Description"
            required
            rows={3}
            placeholder="Ambiance du quartier, desserte, commodités à proximité…"
            hint="20 à 600 caractères. Cette description apparaît sur la page des quartiers."
            error={errors.description?.message}
            {...register('description')}
          />

          <div>
            <Input
              label="Image illustrative (URL)"
              required
              placeholder="https://…"
              leftIcon={<Link2 className="size-4" aria-hidden="true" />}
              hint="Photo de quartier à titre illustratif. Utilisez une URL d’image accessible publiquement."
              error={errors.image_url?.message}
              {...register('image_url')}
            />
            <div className="mt-3 rounded-2xl border border-primary-900/8 bg-primary-50/40 p-3">
              <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wider text-ink/45">
                <ImageIcon className="size-3.5" aria-hidden="true" />
                Aperçu et images disponibles
              </p>
              <div className="mt-2.5 flex items-start gap-3">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-primary-900/8 bg-white">
                  {imageUrl && isValidHttpUrl(imageUrl.trim()) ? (
                    <img
                      src={imageUrl.trim()}
                      alt="Aperçu de l’image du quartier"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="grid size-full place-items-center text-ink/25">
                      <ImageIcon className="size-5" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1">
                  {PRESET_IMAGES.map((url, index) => {
                    const selected = imageUrl.trim() === url;
                    return (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setValue('image_url', url, { shouldValidate: true, shouldDirty: true })}
                        className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                          selected ? 'border-primary-800 ring-2 ring-primary-800/20' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                        aria-label={`Utiliser l’image illustrative n°${index + 1}`}
                        aria-pressed={selected}
                      >
                        <img src={url} alt="" className="size-full object-cover" loading="lazy" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-ink/45">
                Photos de Brazzaville issues de Wikimedia Commons (voir les crédits sur la page À propos).
              </p>
            </div>
          </div>

          <Input
            label="Points forts (facultatif)"
            placeholder="Ex. : Bord de fleuve, Écoles, Marché animé"
            hint="Séparez les points forts par des virgules — 5 maximum."
            error={errors.highlights?.message}
            {...register('highlights')}
          />

          <div className="rounded-2xl border border-primary-900/8 bg-primary-50/40 px-4 py-3.5">
            <Toggle
              checked={isPopular}
              onChange={(checked) =>
                setValue('is_popular', checked, { shouldValidate: true, shouldDirty: true })
              }
              label="Mettre en avant comme quartier populaire"
              description="Les quartiers populaires apparaissent dans la section dédiée de l’accueil et sont plus faciles à trouver depuis la page des quartiers."
            />
          </div>

          {formError && <InlineError>{formError}</InlineError>}
        </form>
      </Modal>

      {/* Confirmation suppression */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => {
          if (!deleteNeighborhood.isPending) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        title="Supprimer ce quartier ?"
        description={
          deleteTarget
            ? `Le quartier « ${deleteTarget.name} » (${deleteTarget.commune}) sera retiré du catalogue public et du formulaire des agents. Cette action est définitive dans la démonstration.`
            : undefined
        }
        confirmLabel="Supprimer le quartier"
        variant="danger"
        loading={deleteNeighborhood.isPending}
      />
    </div>
  );
}
