import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, MapPin, Search, Wallet } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useNeighborhoods } from '@/hooks/useNeighborhoods';
import { PROPERTY_TYPE_PLURALS, BUDGET_OPTIONS } from '@/utils/labels';
import { PROPERTY_TYPES, type PropertyType } from '@/types/property';
import { cn } from '@/utils/cn';

interface PropertySearchProps {
  className?: string;
  showQuickLinks?: boolean;
}

const QUICK_LINKS: { label: string; type: PropertyType; neighborhoodId: string }[] = [
  { label: 'Studio à Moungali', type: 'studio', neighborhoodId: 'neigh_moungali' },
  { label: 'Villa à Mpila', type: 'villa', neighborhoodId: 'neigh_mpila' },
  { label: 'Maison familiale à Bacongo', type: 'maison', neighborhoodId: 'neigh_bacongo' },
  { label: 'Appartement à Talangaï', type: 'appartement', neighborhoodId: 'neigh_talangai' },
];

function FieldShell({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="group flex flex-1 cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-3 transition-colors hover:bg-primary-50/60 focus-within:bg-primary-50/60">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700 transition-colors group-focus-within:bg-primary-800 group-focus-within:text-accent-400">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink/45">
          {label}
        </span>
        {children}
      </span>
    </label>
  );
}

const selectClass =
  'mt-0.5 w-full cursor-pointer appearance-none truncate bg-transparent p-0 text-sm font-semibold text-primary-900 focus:outline-none';

/** Barre de recherche avancée (type de logement, quartier, budget maximum). */
export function PropertySearch({ className, showQuickLinks = true }: PropertySearchProps) {
  const navigate = useNavigate();
  const { data: neighborhoods } = useNeighborhoods();
  const [type, setType] = useState<PropertyType | 'all'>('all');
  const [neighborhood, setNeighborhood] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (type !== 'all') params.set('type', type);
    if (neighborhood !== 'all') params.set('neighborhood', neighborhood);
    if (maxPrice) params.set('max_price', maxPrice);
    const query = params.toString();
    navigate(query ? `/properties?${query}` : '/properties');
  };

  return (
    <div className={className}>
      <form
        onSubmit={handleSubmit}
        className="rounded-[1.75rem] border border-white/70 bg-white p-2.5 shadow-float sm:p-3"
        role="search"
        aria-label="Rechercher un logement à Brazzaville"
      >
        <div className="flex flex-col gap-1.5 lg:flex-row lg:items-stretch">
          <div className="flex flex-1 flex-col divide-y divide-line sm:flex-row sm:divide-x sm:divide-y-0">
            <FieldShell icon={<Home className="size-[1.1rem]" aria-hidden="true" />} label="Type de logement">
              <select
                value={type}
                onChange={(event) => setType(event.target.value as PropertyType | 'all')}
                className={selectClass}
                aria-label="Type de logement"
              >
                <option value="all">Tous les types</option>
                {PROPERTY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {PROPERTY_TYPE_PLURALS[item]}
                  </option>
                ))}
              </select>
            </FieldShell>

            <FieldShell icon={<MapPin className="size-[1.1rem]" aria-hidden="true" />} label="Quartier">
              <select
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
                className={selectClass}
                aria-label="Quartier"
              >
                <option value="all">Tous les quartiers</option>
                {(neighborhoods ?? []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {item.available_properties > 0 ? ` (${item.available_properties})` : ''}
                  </option>
                ))}
              </select>
            </FieldShell>

            <FieldShell icon={<Wallet className="size-[1.1rem]" aria-hidden="true" />} label="Budget maximum">
              <select
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className={selectClass}
                aria-label="Budget maximum par mois"
              >
                <option value="">Sans limite</option>
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    Jusqu’à {option.label}
                  </option>
                ))}
              </select>
            </FieldShell>
          </div>

          <Button
            type="submit"
            size="lg"
            className="h-auto min-h-[3.5rem] rounded-2xl px-8 lg:min-h-0 lg:w-[11.5rem]"
            leftIcon={<Search className="size-[1.1rem]" aria-hidden="true" />}
          >
            Rechercher
          </Button>
        </div>
      </form>

      {showQuickLinks && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
          <span className="mr-1 text-[0.78rem] font-medium text-ink/50">Recherches fréquentes :</span>
          {QUICK_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() =>
                navigate(`/properties?type=${item.type}&neighborhood=${item.neighborhoodId}`)
              }
              className={cn(
                'rounded-full border border-primary-900/10 bg-white/80 px-3.5 py-1.5 text-[0.78rem] font-medium text-primary-900 backdrop-blur transition-colors hover:border-primary-900/25 hover:bg-white',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
