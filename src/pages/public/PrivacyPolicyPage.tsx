import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Cookie,
  Database,
  FileCheck2,
  Globe,
  HardDrive,
  Lock,
  RefreshCw,
  Scale,
  ShieldCheck,
  Users,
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
  { value: '0', label: 'cookie publicitaire, analytique ou tiers' },
  { value: '2', label: 'clés locales fonctionnelles, dans votre navigateur' },
  { value: '0', label: 'coordonnée propriétaire publiée dans le catalogue' },
];

const linkClass = 'font-semibold text-secondary-700 underline-offset-2 hover:underline';

export function PrivacyPolicyPage() {
  const { data: settings } = useSettings();
  const contactEmail = (settings ?? defaultSettings).contact_email;

  const sections: LegalSection[] = [
    {
      id: 'responsable',
      title: 'Responsable du traitement',
      icon: ShieldCheck,
      content: (
        <>
          <LegalP>
            <strong className="font-semibold text-primary-900">Ndako</strong> est une plateforme
            fictive de location immobilière à Brazzaville, publiée à titre de démonstration
            technique et pédagogique. Aucune société réelle n’exploite ce site et aucun traitement
            de données réel n’est réalisé.
          </LegalP>
          <LegalP>
            Dans ce cadre simulé, la personne qui édite la démonstration joue le rôle de
            « responsable du traitement ». Pour toute question relative à ce document, vous pouvez
            écrire à{' '}
            <a href={`mailto:${contactEmail}`} className={`${linkClass} break-all`}>
              {contactEmail}
            </a>
            .
          </LegalP>
        </>
      ),
    },
    {
      id: 'donnees',
      title: 'Données concernées',
      icon: Database,
      content: (
        <>
          <LegalP>
            Selon votre rôle et vos actions dans la démonstration, les catégories suivantes peuvent
            être enregistrées dans votre navigateur. Elles sont fictives ou saisies librement :
          </LegalP>
          <LegalList
            items={[
              <>
                <strong className="font-semibold text-primary-900">Compte locataire</strong> :
                prénom, nom, adresse e-mail, téléphone, biographie facultative, rôle et mot de passe
                de démonstration.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Compte agent</strong> : mêmes
                informations, complétées par l’agence ou la structure partenaire et les annonces
                créées.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Annonces</strong> : titre,
                description, type de bien, pièces, loyer en FCFA, commodités, photos, quartier et
                coordonnées privées du propriétaire (nom et téléphone).
              </>,
              <>
                <strong className="font-semibold text-primary-900">Demandes de visite</strong> :
                logement concerné, date et créneau souhaités, téléphone de contact, message
                facultatif, statut et agent en charge.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Favoris et journal d’activité</strong> :
                logements enregistrés et historique horodaté des décisions importantes (auteur,
                rôle, action, description).
              </>,
              <>
                <strong className="font-semibold text-primary-900">Paramètres</strong> : nom de la
                plateforme, slogan, coordonnées de contact et règles de gouvernance affichées.
              </>,
            ]}
          />
          <LegalP>
            Les formulaires de contact, de mot de passe oublié et d’inscription sont simulés : les
            messages ne sont ni envoyés ni conservés en dehors des données de démonstration.
          </LegalP>
        </>
      ),
    },
    {
      id: 'finalites',
      title: 'Finalités et fondements',
      icon: FileCheck2,
      content: (
        <>
          <LegalP>
            Les informations enregistrées servent uniquement au fonctionnement de la
            démonstration :
          </LegalP>
          <LegalList
            items={[
              <>
                <strong className="font-semibold text-primary-900">Fournir le service</strong> :
                connexion simulée, affichage des annonces validées, gestion des favoris et des
                demandes de visite.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Modérer et tracer</strong> :
                contrôle des annonces avant publication et journalisation des décisions
                importantes.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Organiser les visites</strong> :
                mise en relation du locataire avec l’agent en charge du logement concerné.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Administrer la plateforme</strong> :
                gestion des comptes, des quartiers et des paramètres.
              </>,
            ]}
          />
          <LegalP>
            Aucune donnée n’est utilisée à des fins publicitaires, de profilage commercial ou de
            revente à des tiers.
          </LegalP>
        </>
      ),
    },
    {
      id: 'confidentialite-proprietaire',
      title: 'Confidentialité des propriétaires',
      icon: Lock,
      content: (
        <>
          <LegalP>
            Les coordonnées des propriétaires (nom et téléphone) sont strictement privées. Elles ne
            figurent jamais dans les fiches publiques ni dans les réponses de l’API publique.
          </LegalP>
          <LegalList
            items={[
              <>
                La projection publique d’une annonce retire le bloc propriétaire, le motif de rejet
                et l’identité de l’administrateur validateur.
              </>,
              <>
                Seuls l’agent en charge de l’annonce et les administrateurs accèdent à ces
                coordonnées, pour organiser les visites et contrôler l’annonce.
              </>,
              <>
                Sur une fiche publique, une mention rappelle que les coordonnées du propriétaire
                sont confidentielles ; le locataire passe par l’agent.
              </>,
            ]}
          />
          <LegalCallout tone="safe">
            Cette règle est appliquée dans la couche services : les champs privés sont retirés des
            annonces exposées au public et ne peuvent pas être retrouvés depuis le catalogue.
          </LegalCallout>
        </>
      ),
    },
    {
      id: 'stockage',
      title: 'Où sont stockées les données',
      icon: HardDrive,
      content: (
        <>
          <LegalP>
            En mode démonstration, aucune donnée ne quitte votre navigateur et aucun serveur Ndako
            n’est appelé. Deux clés de stockage local ({' '}
            <LegalCode>localStorage</LegalCode> ) suffisent :
          </LegalP>
          <LegalList
            items={[
              <>
                <LegalCode>ndako:auth.session</LegalCode> — la session simulée (identifiant du
                compte et rôle), conservée jusqu’à la déconnexion.
              </>,
              <>
                <LegalCode>ndako:demo.database.v1</LegalCode> — la base de démonstration complète
                (annonces, comptes, quartiers, visites, favoris, journal, paramètres).
              </>,
            ]}
          />
          <LegalP>
            En navigation privée ou si le stockage local est bloqué, la démo fonctionne en mémoire :
            les données sont alors perdues à la fermeture de l’onglet. Si une API réelle est
            configurée (<LegalCode>VITE_USE_MOCK_API=false</LegalCode>), les échanges passent par le
            client HTTP vers l’URL définie dans <LegalCode>VITE_API_URL</LegalCode>.
          </LegalP>
        </>
      ),
    },
    {
      id: 'acces',
      title: 'Qui accède à quoi',
      icon: Users,
      content: (
        <>
          <LegalP>
            L’accès aux données dépend strictement du rôle du compte connecté :
          </LegalP>
          <LegalList
            items={[
              <>
                <strong className="font-semibold text-primary-900">Visiteur</strong> : annonces
                publiées (disponibles et approuvées), quartiers et pages éditoriales, sans aucune
                donnée privée.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Locataire</strong> : son profil,
                ses favoris et ses propres demandes de visite.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Agent</strong> : ses propres
                annonces (y compris brouillons et rejets), les demandes de visite rattachées et les
                coordonnées propriétaire de ses annonces.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Administrateur</strong> :
                l’ensemble des annonces, comptes, quartiers, visites, paramètres et le journal
                d’activité, pour valider, arbitrer et tracer.
              </>,
            ]}
          />
          <LegalP>
            Chaque décision importante (validation, rejet, changement de disponibilité, gestion
            d’une visite, d’un compte ou d’un quartier) est inscrite dans le journal d’activité avec
            son auteur, son rôle et son horodatage.
          </LegalP>
        </>
      ),
    },
    {
      id: 'conservation',
      title: 'Durées de conservation',
      icon: Clock,
      content: (
        <LegalList
          items={[
            <>
              <strong className="font-semibold text-primary-900">Session simulée</strong> :
              jusqu’à la déconnexion ou à la suppression des données du site par le navigateur.
            </>,
            <>
              <strong className="font-semibold text-primary-900">Base de démonstration</strong> :
              jusqu’à la réinitialisation depuis l’espace administrateur (
              <Link to="/admin/settings" className={linkClass}>
                /admin/settings
              </Link>
              ) ou à l’effacement des clés <LegalCode>ndako:*</LegalCode>.
            </>,
            <>
              <strong className="font-semibold text-primary-900">Journal d’activité</strong> :
              borné pour ne pas saturer le stockage du navigateur et remis à zéro lors d’une
              réinitialisation.
            </>,
          ]}
        />
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies et traceurs',
      icon: Cookie,
      content: (
        <>
          <LegalP>
            Ndako ne dépose aucun cookie HTTP et n’utilise aucun traceur publicitaire, analytique ou
            de réseau social. Seuls deux espaces de stockage local strictement fonctionnels sont
            employés pour faire tourner la démonstration.
          </LegalP>
          <LegalP>
            Le détail des traceurs, de leur durée et de leur suppression figure dans la{' '}
            <Link to="/cookies" className={`${linkClass} inline-flex items-center gap-1`}>
              politique de cookies
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            .
          </LegalP>
        </>
      ),
    },
    {
      id: 'externes',
      title: 'Ressources externes',
      icon: Globe,
      content: (
        <>
          <LegalP>
            Pour afficher son décor, la démonstration charge des photographies depuis Unsplash (
            <LegalCode>images.unsplash.com</LegalCode>) et Wikimedia Commons (
            <LegalCode>thumb.wikimedia.org</LegalCode>). Comme pour toute ressource distante, ces
            hébergeurs reçoivent des données techniques (adresse IP, type de navigateur, page de
            référence) ; Ndako n’a pas accès à ces informations et ne les conserve pas.
          </LegalP>
          <LegalList
            items={[
              <>
                Polices de caractères auto-hébergées (Fraunces et Plus Jakarta Sans) : aucun appel
                à Google Fonts.
              </>,
              <>
                Aucun script tiers, pixel de suivi, widget de réseau social ou outil de mesure
                d’audience.
              </>,
              <>
                En mode API réelle uniquement : appels vers le domaine configuré dans{' '}
                <LegalCode>VITE_API_URL</LegalCode>.
              </>,
            ]}
          />
        </>
      ),
    },
    {
      id: 'droits',
      title: 'Vos droits et comment les exercer',
      icon: Scale,
      content: (
        <>
          <LegalP>
            Pour un traitement réel, vous disposeriez de droits d’accès, de rectification,
            d’effacement, de limitation et d’opposition. Dans la démonstration, vous pouvez les
            exercer immédiatement, sans intermédiaire :
          </LegalP>
          <LegalList
            items={[
              <>
                <strong className="font-semibold text-primary-900">Accéder</strong> : consultez
                « Mon profil » et les écrans de votre espace pour voir les données enregistrées.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Rectifier</strong> : modifiez
                vos coordonnées dans{' '}
                <Link to="/account/profile" className={linkClass}>
                  /account/profile
                </Link>{' '}
                ou vos annonces depuis l’espace agent.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Effacer</strong> : déconnectez-vous,
                réinitialisez les données depuis{' '}
                <Link to="/admin/settings" className={linkClass}>
                  /admin/settings
                </Link>{' '}
                ou supprimez les clés <LegalCode>ndako:*</LegalCode> de votre navigateur.
              </>,
              <>
                <strong className="font-semibold text-primary-900">Poser une question</strong> :
                écrivez à{' '}
                <a href={`mailto:${contactEmail}`} className={`${linkClass} break-all`}>
                  {contactEmail}
                </a>
                .
              </>,
            ]}
          />
          <LegalCallout tone="accent">
            La réinitialisation remplace toutes vos modifications par les données de départ et
            rétablit le mot de passe de démonstration <LegalCode>demo1234</LegalCode>. Elle est
            irréversible dans le navigateur.
          </LegalCallout>
        </>
      ),
    },
    {
      id: 'securite',
      title: 'Sécurité et limites de la démonstration',
      icon: ShieldCheck,
      content: (
        <>
          <LegalCallout tone="accent">
            Ne saisissez jamais de données personnelles réelles dans cette démonstration : les mots
            de passe sont stockés en clair dans le navigateur, le jeton de session n’est pas signé
            et les rôles sont vérifiés côté client uniquement.
          </LegalCallout>
          <LegalP>
            L’architecture est pensée pour une future API REST Laravel + MySQL qui prendrait le
            relais : validation systématique côté serveur, hachage des mots de passe, jetons signés
            et expirants, contrôle des rôles et de la propriété des annonces, journal d’activité
            centralisé. Ces garanties ne sont pas encore actives.
          </LegalP>
        </>
      ),
    },
    {
      id: 'evolution',
      title: 'Mise à jour de cette politique',
      icon: RefreshCw,
      content: (
        <LegalP>
          Version de démonstration — décembre 2026. Toute évolution du fonctionnement de la
          plateforme (branchement d’une API réelle, ajout de traceurs, nouveau formulaire) fera
          l’objet d’une mise à jour de cette page et de la politique de cookies.
        </LegalP>
      ),
    },
  ];

  return (
    <LegalPageLayout
      pageLabel="Politique de confidentialité"
      eyebrow="Confidentialité & données personnelles"
      title="Politique de confidentialité"
      description="Quelles données fictives circulent dans la démonstration Ndako, pourquoi, où elles sont conservées et comment exercer vos droits — en toute transparence."
      icon={ShieldCheck}
      highlights={HIGHLIGHTS}
      sections={sections}
      otherPage={{
        to: '/cookies',
        label: 'Politique de cookies',
        description: 'Traceurs fonctionnels, stockage local et gestion de vos préférences.',
      }}
      contactEmail={contactEmail}
    />
  );
}
