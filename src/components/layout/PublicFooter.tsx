import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Logo } from '@/components/common/Logo';
import { defaultSettings } from '@/data';
import { useSettings } from '@/hooks/useSettings';

const EXPLORE_LINKS = [
  { to: '/properties', label: 'Tous les logements' },
  { to: '/properties?sort=newest', label: 'Dernières annonces' },
  { to: '/neighborhoods', label: 'Quartiers de Brazzaville' },
  { to: '/#fonctionnement', label: 'Comment ça marche' },
  { to: '/about', label: 'À propos de Ndako' },
];

const SPACE_LINKS = [
  { to: '/account', label: 'Espace locataire' },
  { to: '/account/favorites', label: 'Mes favoris' },
  { to: '/account/visits', label: 'Mes demandes de visite' },
  { to: '/agent', label: 'Espace agent' },
  { to: '/admin', label: 'Espace administrateur' },
];

export function PublicFooter() {
  const { data: settings } = useSettings();
  const contact = settings ?? defaultSettings;

  return (
    <footer className="relative overflow-hidden bg-primary-950 text-primary-100">
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-secondary-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-accent-500/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative py-14 lg:py-18">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="inline-flex rounded-xl" aria-label="Ndako — accueil">
              <Logo variant="light" showTagline />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-primary-100/70">
              Ndako, « la maison » en lingala, accompagne les Brazzavillois dans la recherche d’un
              logement clair, vérifié et adapté à leur budget — chambre, studio, appartement, maison
              ou villa.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent-500/25 bg-accent-500/10 px-3.5 py-1.5 text-[0.72rem] font-medium text-accent-200">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden="true" />
              Démonstration — données fictives
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-accent-400">
              Explorer
            </h3>
            <ul className="mt-5 space-y-3">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-primary-100/75 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-accent-400">
              Mon espace
            </h3>
            <ul className="mt-5 space-y-3">
              {SPACE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-primary-100/75 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-accent-400">
              Nous joindre
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-primary-100/75">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                <span>{contact.contact_address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                <span>{contact.contact_phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                <span className="break-all">{contact.contact_email}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                <span>Lun. – Sam. · 8h00 à 18h00</span>
              </li>
            </ul>
            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 transition-colors hover:text-accent-200"
            >
              Nous écrire
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.78rem] text-primary-100/55 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} Ndako — Projet de démonstration. Aucune offre réelle, aucun paiement.</p>
            <p>Photographies : Unsplash & contributeurs Wikimedia Commons.</p>
          </div>
          <nav aria-label="Informations légales" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              to="/privacy"
              className="font-medium text-primary-100/80 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Politique de confidentialité
            </Link>
            <Link
              to="/cookies"
              className="font-medium text-primary-100/80 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Politique de cookies
            </Link>
            <Link
              to="/about#credits"
              className="font-medium text-primary-100/80 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Crédits photo
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
