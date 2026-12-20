import { Info, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

/** Bandeau permanent rappelant que la plateforme est une démonstration fictive. */
export function DemoBanner() {
  return (
    <div className="relative z-[60] bg-primary-950 text-primary-100">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 text-center text-[0.72rem] font-medium tracking-wide sm:text-xs">
        <Sparkles className="size-3.5 shrink-0 text-accent-400" aria-hidden="true" />
        <span>
          Version de démonstration — annonces, prix et comptes sont fictifs. Aucune transaction réelle.
        </span>
        <Link
          to="/about"
          className="inline-flex items-center gap-1 font-semibold text-accent-300 underline-offset-2 hover:underline"
        >
          En savoir plus
          <Info className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
