import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  CarFront,
  Check,
  Clock,
  Droplets,
  Info,
  Lock,
  MapPin,
  Maximize,
  Phone,
  ShieldCheck,
  Sofa,
  Sparkles,
  UserRound,
  Zap,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button, ButtonLink } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { PageLoader } from '@/components/common/Spinner';
import { FavoriteButton } from '@/components/property/FavoriteButton';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyImage } from '@/components/property/PropertyImage';
import { VisitFormModal } from '@/components/visits/VisitFormModal';
import { demoUsers } from '@/data/users';
import { useAuth } from '@/hooks/useAuth';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { usePublicProperties, usePublicProperty } from '@/hooks/useProperties';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';
import { CONDITION_LABELS, PROPERTY_TYPE_LABELS } from '@/utils/labels';

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { user } = useAuth();

  const propertyQuery = usePublicProperty(id);
  const neighborhoodsQuery = useNeighborhoods();
  const [visitOpen, setVisitOpen] = useState(false);

  const property = propertyQuery.data ?? null;
  const neighborhoods = neighborhoodsQuery.data ?? [];
  const neighborhood = property
    ? neighborhoods.find((item) => item.id === property.neighborhood_id)
    : undefined;

  const similarQuery = usePublicProperties({
    type: property?.property_type ?? 'appartement',
    per_page: 4,
    sort: 'newest',
  });
  const similar = (similarQuery.data?.data ?? [])
    .filter((item) => item.id !== property?.id)
    .slice(0, 3);

  if (propertyQuery.isLoading) {
    return <PageLoader label="Chargement du logement…" />;
  }

  if (propertyQuery.isError || !property) {
    return (
      <Container className="py-20">
        <div className="mx-auto max-w-xl text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-primary-50 text-primary-700">
            <Building2 className="size-7" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-6 justify-center">Annonce introuvable</p>
          <h1 className="mt-3 text-3xl font-semibold text-primary-900 sm:text-4xl">
            Ce logement n’est plus disponible en ligne.
          </h1>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">
            L’annonce a peut-être été louée, retirée du catalogue ou n’a jamais été publiée. Explorez
            les autres logements vérifiés actuellement disponibles à Brazzaville.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/properties" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
              Retour au catalogue
            </ButtonLink>
            <ButtonLink to="/" variant="outline">
              Page d’accueil
            </ButtonLink>
          </div>
        </div>
      </Container>
    );
  }

  const typeLabel = PROPERTY_TYPE_LABELS[property.property_type];
  const typeName = typeLabel.toLowerCase();
  const typeArticle = ['villa', 'maison', 'chambre'].includes(typeName)
    ? 'cette'
    : /^[aeiouy]/.test(typeName)
      ? 'cet'
      : 'ce';
  const agent = demoUsers.find((item) => item.id === property.agent_id && item.role === 'agent');
  const agentName = agent ? `${agent.first_name} ${agent.last_name}` : 'Équipe Ndako';
  const publishedLabel = property.published_at ? formatDate(property.published_at) : null;

  const handleVisitClick = () => {
    if (!user) {
      toast.info(
        'Connectez-vous pour demander une visite.',
        'Un compte locataire gratuit suffit pour envoyer et suivre vos demandes.',
      );
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (user.role !== 'user') {
      toast.info(
        'Demandes de visite réservées aux locataires',
        'Utilisez un compte locataire de démonstration pour tester ce parcours.',
      );
      return;
    }
    setVisitOpen(true);
  };

  const facts = [
    { icon: Building2, label: 'Type de bien', value: typeLabel },
    { icon: Maximize, label: 'Surface', value: `${property.surface_area} m²` },
    { icon: BedDouble, label: 'Chambres', value: String(property.bedrooms) },
    { icon: Bath, label: 'Salles de bain', value: String(property.bathrooms) },
    { icon: Sofa, label: 'Séjours', value: String(property.living_rooms) },
    { icon: Sparkles, label: 'État général', value: CONDITION_LABELS[property.general_condition] },
  ];

  const amenities = [
    { label: 'Eau courante', description: 'Arrivée d’eau fonctionnelle', available: property.water_available, icon: Droplets },
    { label: 'Électricité', description: 'Raccordement opérationnel', available: property.electricity_available, icon: Zap },
    { label: 'Parking', description: 'Stationnement sur place', available: property.parking_available, icon: CarFront },
  ];

  return (
    <div className="bg-background pb-20">
      <Container className="pt-6 sm:pt-8">
        {/* Fil d'Ariane */}
        <nav className="flex flex-wrap items-center gap-2 text-[0.8rem] text-ink/50" aria-label="Fil d’Ariane">
          <Link to="/" className="transition-colors hover:text-primary-800">
            Accueil
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/properties" className="transition-colors hover:text-primary-800">
            Logements
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-primary-900">{property.title}</span>
        </nav>

        {/* En-tête de l'annonce */}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary-200 bg-secondary-50 px-3 py-1.5 text-[0.74rem] font-semibold text-secondary-800">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Annonce vérifiée
              </span>
              <span className="rounded-full border border-primary-900/10 bg-white px-3 py-1.5 text-[0.74rem] font-semibold text-primary-800">
                {typeLabel}
              </span>
              <span className="text-[0.76rem] font-medium text-ink/45">Réf. {property.reference}</span>
            </div>
            <h1 className="mt-3 max-w-3xl font-display text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.01em] text-primary-900 sm:text-[2.5rem]">
              {property.title}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.92rem] text-ink/60">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-secondary-600" aria-hidden="true" />
                {neighborhood ? `${neighborhood.name}, ${neighborhood.commune}` : 'Brazzaville'}
              </span>
              {publishedLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-secondary-600" aria-hidden="true" />
                  Publié le {publishedLabel}
                </span>
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:hidden">
            <FavoriteButton
              propertyId={property.id}
              propertyTitle={property.title}
              variant="inline"
              className="flex-1"
            />
          </div>
        </div>

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
          {/* Colonne principale */}
          <div className="flex min-w-0 flex-col gap-7">
            <PropertyGallery property={property} />

            {/* Chiffres clés */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div
                    key={fact.label}
                    className="rounded-2xl border border-primary-900/8 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(18,60,50,0.03)]"
                  >
                    <Icon className="size-[1.1rem] text-secondary-600" aria-hidden="true" />
                    <p className="mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-ink/45">
                      {fact.label}
                    </p>
                    <p className="mt-0.5 text-[0.95rem] font-semibold text-primary-900">{fact.value}</p>
                  </div>
                );
              })}
            </section>

            {/* Description */}
            <section className="rounded-3xl border border-primary-900/8 bg-white p-6 shadow-soft sm:p-7">
              <p className="eyebrow">Présentation</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-primary-900">
                À propos de {typeArticle} {typeName}
              </h2>
              <p className="mt-4 whitespace-pre-line text-[0.95rem] leading-[1.8] text-ink/72">
                {property.description}
              </p>

              <div className="mt-7 border-t border-line pt-6">
                <h3 className="font-display text-xl font-semibold text-primary-900">
                  Équipements & commodités
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {amenities.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
                          item.available
                            ? 'border-secondary-100 bg-secondary-50/50'
                            : 'border-line bg-background/60'
                        }`}
                      >
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-xl ${
                            item.available
                              ? 'bg-white text-secondary-700'
                              : 'bg-white text-ink/30'
                          }`}
                        >
                          <Icon className="size-[1.05rem]" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              item.available ? 'text-primary-900' : 'text-ink/45 line-through'
                            }`}
                          >
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[0.76rem] text-ink/50">
                            {item.available ? item.description : 'Non disponible'}
                          </p>
                        </div>
                        {item.available && (
                          <Check className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-accent-200/70 bg-accent-50/60 px-4 py-3.5 text-[0.82rem] leading-relaxed text-ink/70">
                <Lock className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
                <p>
                  Les coordonnées du propriétaire sont strictement confidentielles. Toutes les
                  visites sont organisées par l’agent en charge du bien, sans frais de dossier.
                </p>
              </div>
            </section>

            {/* Quartier */}
            {neighborhood && (
              <section className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-soft">
                <div className="grid md:grid-cols-[15rem_minmax(0,1fr)]">
                  <div className="relative h-48 md:h-auto">
                    <PropertyImage
                      src={neighborhood.image_url}
                      alt={`Quartier de ${neighborhood.name} à Brazzaville — photo illustrative`}
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-7">
                    <p className="eyebrow">Le quartier</p>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-primary-900">
                      {neighborhood.name}
                      <span className="ml-2 font-sans text-[0.82rem] font-medium text-ink/45">
                        {neighborhood.commune}
                      </span>
                    </h2>
                    <p className="mt-3 text-[0.9rem] leading-relaxed text-ink/65">
                      {neighborhood.description}
                    </p>
                    {neighborhood.highlights.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {neighborhood.highlights.map((highlight) => (
                          <span
                            key={highlight}
                            className="rounded-full border border-primary-900/8 bg-primary-50/70 px-2.5 py-1 text-[0.74rem] font-medium text-primary-800"
                          >
                            {highlight}
                          </span>
                        ))}
                      </div>
                    )}
                    <Link
                      to={`/properties?neighborhood=${neighborhood.id}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary-700 transition-colors hover:text-secondary-800"
                    >
                      Voir les logements dans ce quartier
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Colonne latérale */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-card sm:p-6">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink/45">
                Loyer mensuel
              </p>
              <p className="mt-1.5 font-display text-[2.1rem] font-semibold leading-none text-primary-900">
                {formatCurrency(property.monthly_price)}
                <span className="ml-1 font-sans text-sm font-medium text-ink/45">/mois</span>
              </p>
              <p className="mt-2 text-[0.8rem] text-ink/55">
                Prix indicatif de démonstration — hors charges, à confirmer avec l’agent.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handleVisitClick}
                  leftIcon={<CalendarCheck className="size-[1.1rem]" aria-hidden="true" />}
                >
                  Demander une visite
                </Button>
                <FavoriteButton
                  propertyId={property.id}
                  propertyTitle={property.title}
                  variant="inline"
                  className="w-full"
                />
              </div>

              {!user && (
                <p className="mt-3 text-center text-[0.76rem] leading-relaxed text-ink/50">
                  La demande de visite et les favoris nécessitent un compte locataire (gratuit).
                </p>
              )}
              {user && user.role !== 'user' && (
                <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-primary-50/70 px-3 py-2.5 text-[0.76rem] leading-relaxed text-ink/60">
                  <Info className="mt-0.5 size-3.5 shrink-0 text-secondary-600" aria-hidden="true" />
                  Vous êtes connecté(e) en tant qu’{user.role === 'admin' ? 'administrateur' : 'agent'} :
                  les demandes de visite sont réservées aux comptes locataires.
                </p>
              )}

              <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[0.82rem] text-ink/65">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                  Annonce contrôlée et validée par notre équipe
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                  Visite gratuite, sans engagement
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                  Coordonnées du propriétaire protégées
                </li>
              </ul>
            </div>

            {/* Agent */}
            <div className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft sm:p-6">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink/45">
                Votre agent dédié
              </p>
              <div className="mt-4 flex items-center gap-3.5">
                <Avatar
                  firstName={agent?.first_name ?? 'Équipe'}
                  lastName={agent?.last_name ?? 'Ndako'}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-primary-900">{agentName}</p>
                  <p className="text-[0.8rem] text-ink/55">
                    {agent?.agency_name ?? 'Agence partenaire Ndako'}
                  </p>
                </div>
              </div>
              {agent?.bio && (
                <p className="mt-3.5 text-[0.84rem] leading-relaxed text-ink/62">{agent.bio}</p>
              )}
              {agent?.phone && (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-primary-50/70 px-3.5 py-2.5 text-sm font-medium text-primary-900">
                  <Phone className="size-4 text-secondary-600" aria-hidden="true" />
                  {agent.phone}
                  <span className="ml-auto text-[0.68rem] font-normal text-ink/40">démo</span>
                </p>
              )}
              <p className="mt-3 flex items-center gap-1.5 text-[0.74rem] text-ink/45">
                <UserRound className="size-3.5" aria-hidden="true" />
                Agent rattaché à l’annonce {property.reference}
              </p>
            </div>
          </aside>
        </div>

        {/* Annonces similaires */}
        {similar.length > 0 && (
          <section className="mt-16 border-t border-line pt-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">À découvrir aussi</p>
                <h2 className="mt-2 text-2xl font-semibold text-primary-900 sm:text-3xl">
                  Autres {typeName}s disponibles
                </h2>
              </div>
              <ButtonLink
                to={`/properties?type=${property.property_type}`}
                variant="outline"
                rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
                className="shrink-0 self-start sm:self-auto"
              >
                Tout voir
              </ButtonLink>
            </div>
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  neighborhoodName={
                    neighborhoods.find((neighborhoodItem) => neighborhoodItem.id === item.neighborhood_id)
                      ?.name
                  }
                />
              ))}
            </div>
          </section>
        )}
      </Container>

      {user?.role === 'user' && (
        <VisitFormModal
          open={visitOpen}
          onClose={() => setVisitOpen(false)}
          property={property}
          neighborhoodName={neighborhood?.name}
        />
      )}
    </div>
  );
}
