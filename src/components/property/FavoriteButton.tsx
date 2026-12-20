import { useState, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

interface FavoriteButtonProps {
  propertyId: string;
  propertyTitle?: string;
  variant?: 'icon' | 'inline';
  className?: string;
}

/**
 * Bouton favori (comptes locataires uniquement).
 * Un visiteur est redirigé vers /login en conservant la page d'origine ;
 * les comptes agent et administrateur ne voient pas ce bouton.
 */
export function FavoriteButton({
  propertyId,
  propertyTitle,
  variant = 'icon',
  className,
}: FavoriteButtonProps) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(false);

  if (user && user.role !== 'user') return null;

  const favorite = Boolean(user) && isFavorite(propertyId);

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      toast.info(
        'Connectez-vous pour enregistrer ce logement.',
        'Vos favoris sont conservés sur votre compte locataire.',
      );
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    if (pending) return;
    setPending(true);
    try {
      const result = await toggleFavorite(propertyId);
      if (result.favorited) {
        toast.success(
          'Ajouté à vos favoris',
          propertyTitle ? `« ${propertyTitle} » est enregistré dans votre espace.` : undefined,
        );
      } else {
        toast.info('Retiré de vos favoris');
      }
    } catch (error) {
      toast.error(
        'Impossible de modifier vos favoris',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
    } finally {
      setPending(false);
    }
  };

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={(event) => void handleClick(event)}
        aria-pressed={favorite}
        disabled={pending}
        className={cn(
          'inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-60',
          favorite
            ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
            : 'border-primary-900/15 bg-white text-primary-900 hover:border-primary-900/30 hover:bg-primary-50/60',
          className,
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Heart className={cn('size-4', favorite && 'fill-rose-500 text-rose-500')} aria-hidden="true" />
        )}
        {favorite ? 'Enregistré dans mes favoris' : 'Ajouter aux favoris'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(event) => void handleClick(event)}
      aria-pressed={favorite}
      aria-label={
        favorite
          ? `Retirer ${propertyTitle ?? 'ce logement'} des favoris`
          : `Ajouter ${propertyTitle ?? 'ce logement'} aux favoris`
      }
      disabled={pending}
      className={cn(
        'grid size-10 place-items-center rounded-full bg-white/95 text-primary-900 shadow-[0_6px_18px_-6px_rgba(7,26,22,0.4)] backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white active:scale-95',
        className,
      )}
    >
      {pending ? (
        <Loader2 className="size-[1.1rem] animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={cn(
            'size-[1.15rem] transition-colors',
            favorite ? 'fill-rose-500 text-rose-500' : 'text-primary-900',
          )}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
