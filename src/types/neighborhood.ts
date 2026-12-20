/** Module quartiers — catalogue de Brazzaville. */

export interface Neighborhood {
  id: string;
  name: string;
  commune: string;
  description: string;
  image_url: string;
  /** Crédit photo / licence (les photos de quartiers sont illustratives). */
  image_credit?: string;
  is_popular: boolean;
  highlights: string[];
  created_at: string;
  updated_at: string;
}

/** Quartier enrichi des statistiques calculées à partir des annonces. */
export interface NeighborhoodWithStats extends Neighborhood {
  available_properties: number;
  total_properties: number;
  min_price: number | null;
}

export interface NeighborhoodInput {
  name: string;
  commune: string;
  description: string;
  image_url: string;
  image_credit?: string;
  is_popular: boolean;
  highlights: string[];
}
