import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cookie,
  FileCheck2,
  Globe,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import {
  LegalCallout,
  LegalCode,
  LegalList,
  LegalPageLayout,
  LegalP,
  type LegalSection,
} from '@/components/common/LegalPageLayout';
import { defaultSettings } from '@/data';
import { useSettings } from '@/hooks/useSettings';

const HIGHLIGHTS = [
  { value: '0', label: 'cookie HTTP déposé par Ndako' },
  { value: '2', label: 'traceurs locaux strictement fonctionnels' },
  { value: '0', label: 'outil d’analyse, de profilage ou de publicité' },
];

const linkClass = 'font-semibold text-secondary-700 underline-offset-2 hover:underline';

interface TrackerCardProps {
  name: string;
  icon: LucideIcon;
  purpose: string;
  content: string;
  duration: string;
}

/** Fiche descriptive d’une clé de stockage locale fonctionnelle. */
function TrackerCard({ name, icon: Icon, purpose, content, duration }: TrackerCardProps) {
  const rows = [
    { label: 'Type', value: 'Stockage local du navigateur (localStorage), sans envoi automatique.' },
    { label: 'Finalité', value: purpose },
    { label: 'Contenu', value: content },
    { label: 'Durée', value: duration },
  ];

  return (
    <article className="rounded-2xl border border-primary-900/8 bg-background/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <code className="break-all rounded-lg bg-primary-800 px-2.5 py-1 font-mono text-[0.78rem] font-medium text-accent-200">
            {name}
          </code>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-50 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wider text-secondary-700">
          <span className="size-1.5 rounded-full bg-secondary-500" aria-hidden="true" />
          Fonctionnel
        </span>
      </div>

      <dl className="mt-4 space-y-2.5 border-t border-primary-900/6 pt-4 text-[0.86rem] leading-relaxed">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-0.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-3">
            <dt className="font-semibold text-primary-900">{row.label}</dt>
            <dd className="text-ink/65">{row.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function CookiePolicyPage() {
  const { data: settings } = useSettings();
  const contactEmail = (settings ?? defaultSettings).contact_email;

  const sections: LegalSection[] = [
    {
      id: 'principes',
      title: 'Cookies et stockage local : de quoi parle-t-on ?',
      icon: Cookie,
      content: (
        <>
          <LegalP>
            Un <strong className="font-semibold text-primary-900">cookie</strong> est un petit
            fichier déposé par un site dans le navigateur, renvoyé automatiquement à chaque requête
            vers ce site. Le <strong className="font-semibold text-primary-900">stockage local</strong>{' '}
            (<LegalCode>localStorage</LegalCode>) est un mécanisme voisin : il conserve des données
            dans le navigateur, mais sans les envoyer automatiquement à un serveur.
          </LegalP>
          <LegalP>
            Ndako n’écrit <strong className="font-semibold text-primary-900">aucun cookie HTTP</strong>{' '}
            et n’emploie que deux espaces de stockage local strictement fonctionnels, décrits
            ci-dessous.
          </LegalP>
        </>
      ),
    },
    {
      id: 'traceurs-utilises',
      title: 'Les traceurs fonctionnels utilisés',
      icon: HardDrive,
      content: (
        <>
          <div className="grid gap-4">
            <TrackerCard
              name="ndako:auth.session"
              icon={ShieldCheck}
              purpose="Maintenir la session simulée et savoir quel compte de démonstration est connecté, avec son rôle."
              content="Identifiant du compte et rôle (jeton local non signé). Aucun mot de passe n’y figure."
              duration="Jusqu’à la déconnexion ou à l’effacement des données du site."
            />
            <TrackerCard
              name="ndako:demo.database.v1"
              icon={HardDrive}
              purpose="Faire persister la base de démonstration entre deux visites : annonces, comptes fictifs, quartiers, visites, favoris, journal d’activité et paramètres."
              content="Base de démonstration complète et versionnée, au format JSON."
              duration="Persistante, jusqu’à la réinitialisation depuis /admin/settings ou à l’effacement des données du site."
            />
          </div>
          <LegalCallout tone="safe">
            Aucun cookie HTTP n’est déposé par Ndako. Ces deux clés restent dans votre navigateur,
            ne sont jamais lues par un tiers et ne sont transmises à aucun serveur Ndako en mode
            démonstration.
          </LegalCallout>
        </>
      ),
    },
    {
      id: 'non-utilises',
      title: 'Ce que Ndako n’utilise pas',
      icon: ShieldCheck,
      content: (
        <>
          <LegalP>
            Pour respecter votre vie privée, la démonstration se passe entièrement des traceurs
            habituels des sites immobiliers :
          </LegalP>
          <LegalList
            marker="cross"
            items={[
              'Aucun cookie publicitaire, de reciblage ou de partage vers des régies.',
              'Aucun outil de mesure d’audience ou d’analyse comportementale (pas de Google Analytics ni équivalent).',
              'Aucun pixel de suivi, widget de réseau social ou bouton de partage tiers.',
              'Aucun profilage ni personnalisation publicitaire.',
              'Aucun cookie tiers ni appel à Google Fonts : les polices sont auto-hébergées (Fraunces, Plus Jakarta Sans).',
              'Aucun usage de sessionStorage ni d’indexedDB.',
            ]}
          />
        </>
      ),
    },
    {
      id: 'consentement',
      title: 'Consentement et base fonctionnelle',
      icon: FileCheck2,
      content: (
        <>
          <LegalP>
            Les deux traceurs utilisés sont strictement nécessaires au fonctionnement demandé :
            sans eux, impossible de rester connecté ou de conserver vos favoris, vos demandes de
            visite et vos réglages. C’est pourquoi la démonstration n’affiche pas de bandeau de
            consentement : aucun traceur non essentiel n’est déposé.
          </LegalP>
          <LegalList
            items={[
              <>
                Si un outil de mesure d’audience ou tout autre traceur non fonctionnel était
                ajouté, un consentement préalable serait recueilli et pourrait être refusé aussi
                facilement qu’accepté.
              </>,
              <>
                Avec l’API Laravel cible, seuls des cookies strictement nécessaires seraient
                employés (cookie de session et jeton anti-CSRF), sans cookie publicitaire.
              </>,
            ]}
          />
        </>
      ),
    },
    {
      id: 'externes',
      title: 'Requêtes vers des services externes',
      icon: Globe,
      content: (
        <>
          <LegalP>
            Pour afficher son décor, la démonstration charge des photographies depuis Unsplash (
            <LegalCode>images.unsplash.com</LegalCode>) et Wikimedia Commons (
            <LegalCode>thumb.wikimedia.org</LegalCode>). Ces requêtes transmettent à ces hébergeurs
            des données techniques (adresse IP, type de navigateur, page de référence). Aucun
            cookie Ndako ne les accompagne et Ndako ne reçoit rien en retour.
          </LegalP>
          <LegalP>
            En mode API réelle (<LegalCode>VITE_USE_MOCK_API=false</LegalCode>), l’application
            appelle le domaine configuré dans <LegalCode>VITE_API_URL</LegalCode> et ajoute un
            en-tête <LegalCode>Authorization: Bearer …</LegalCode> à partir du jeton stocké dans{' '}
            <LegalCode>ndako:auth.session</LegalCode> — là encore, sans cookie.
          </LegalP>
        </>
      ),
    },
    {
      id: 'gestion',
      title: 'Supprimer ou bloquer ces traceurs',
      icon: Trash2,
      content: (
        <>
          <LegalList
            items={[
              <>
                <strong className="font-semibold text-primary-900">Se déconnecter</strong> depuis
                l’en-tête ou le menu latéral efface la session (<LegalCode>ndako:auth.session</LegalCode>).
              </>,
              <>
                <strong className="font-semibold text-primary-900">Réinitialiser la démo</strong>{' '}
                depuis{' '}
                <Link to="/admin/settings" className={linkClass}>
                  /admin/settings
                </Link>{' '}
                remet la base de départ ; les deux clés sont réécrites avec les données fictives
                d’origine.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Vider les données du site</strong>{' '}
                dans les réglages du navigateur (cookies et données des sites) supprime toutes les
                clés <LegalCode>ndako:*</LegalCode>.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Naviguer en privé</strong> :
                les données sont effacées automatiquement à la fermeture de la fenêtre.
              </>,
            ]}
          />
          <LegalCallout tone="info">
            Si vous bloquez le stockage local, la démonstration continue de fonctionner en mémoire,
            mais la connexion, les favoris et la base de démonstration sont perdus au rechargement
            ou à la fermeture de l’onglet.
          </LegalCallout>
        </>
      ),
    },
    {
      id: 'evolution',
      title: 'Mise à jour de cette politique',
      icon: RefreshCw,
      content: (
        <LegalP>
          Version de démonstration — décembre 2026. Cette politique évoluera avec la plateforme :
          tout ajout de traceur, de service externe ou d’API réelle fera l’objet d’une mise à jour
          de cette page, en cohérence avec la{' '}
          <Link to="/privacy" className={`${linkClass} inline-flex items-center gap-1`}>
            politique de confidentialité
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          .
        </LegalP>
      ),
    },
  ];

  return (
    <LegalPageLayout
      pageLabel="Politique de cookies"
      eyebrow="Traceurs & stockage local"
      title="Politique de cookies"
      description="Ndako n’utilise ni cookie publicitaire, ni outil d’analyse : seulement deux espaces de stockage local fonctionnels, détaillés ici en toute clarté."
      icon={Cookie}
      highlights={HIGHLIGHTS}
      sections={sections}
      otherPage={{
        to: '/privacy',
        label: 'Politique de confidentialité',
        description: 'Données traitées, confidentialité des propriétaires et exercice de vos droits.',
      }}
      contactEmail={contactEmail}
    />
  );
}
