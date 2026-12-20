import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { CITY_IMAGES, defaultSettings } from '@/data';
import { useSettings } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import { emailField } from '@/utils/validators';

const SUBJECTS = [
  { value: 'recherche', label: 'Recherche d’un logement' },
  { value: 'visite', label: 'Question sur une visite' },
  { value: 'annonce', label: 'Signaler une annonce' },
  { value: 'partenariat', label: 'Devenir agent partenaire' },
  { value: 'autre', label: 'Autre demande' },
] as const;

const contactSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, 'Indiquez votre nom complet (3 caractères minimum).')
    .max(80, 'Le nom est trop long.'),
  email: emailField,
  subject: z.enum(['recherche', 'visite', 'annonce', 'partenariat', 'autre'], {
    error: 'Choisissez l’objet de votre message.',
  }),
  message: z
    .string()
    .trim()
    .min(20, 'Votre message doit contenir au moins 20 caractères.')
    .max(1000, 'Le message ne doit pas dépasser 1 000 caractères.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const FAQ = [
  {
    question: 'La création d’un compte est-elle payante ?',
    answer:
      'Non. La consultation des annonces est libre et la création d’un compte locataire est gratuite : elle permet d’enregistrer vos favoris et de demander des visites. Dans cette démonstration, aucun paiement n’est demandé.',
  },
  {
    question: 'Comment une annonce est-elle vérifiée ?',
    answer:
      'Un agent crée l’annonce en brouillon puis la soumet à validation. Un administrateur examine le titre, la description, les photos, le loyer et les caractéristiques avant de l’approuver ou de la rejeter avec un motif.',
  },
  {
    question: 'Pourquoi les coordonnées du propriétaire ne sont-elles pas visibles ?',
    answer:
      'Pour protéger la vie privée des propriétaires. Ces informations sont strictement réservées à l’agent en charge de l’annonce et à l’administration ; les locataires échangent avec l’agent via la demande de visite.',
  },
  {
    question: 'Puis-je visiter un logement avant de m’engager ?',
    answer:
      'Oui. Depuis la fiche d’un logement, connectez-vous avec un compte locataire puis choisissez une date et un créneau. L’agent confirme le rendez-vous, le reporte ou l’annule selon les disponibilités.',
  },
  {
    question: 'Les données affichées sont-elles réelles ?',
    answer:
      'Non : cette application est une démonstration. Les annonces, prix, comptes, visites et statistiques sont fictifs. L’authentification est simulée dans le navigateur et n’offre aucune sécurité réelle.',
  },
];

export function ContactPage() {
  const toast = useToast();
  const settingsQuery = useSettings();
  const settings = settingsQuery.data ?? defaultSettings;
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      full_name: '',
      email: '',
      subject: 'recherche',
      message: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    // Démonstration : aucun message n'est réellement envoyé.
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    setSent(true);
    reset();
    toast.success(
      'Message simulé avec succès',
      `Merci ${values.full_name.split(' ')[0]} ! Dans cette démonstration, aucun e-mail n’est réellement envoyé.`,
    );
  });

  const contactCards = [
    {
      icon: MapPin,
      label: 'Adresse (démonstration)',
      value: settings.contact_address,
      hint: 'Accueil sur rendez-vous uniquement',
    },
    {
      icon: Phone,
      label: 'Téléphone',
      value: settings.contact_phone,
      hint: 'Lun. – ven. · 8h00 à 17h00',
      href: `tel:${settings.contact_phone.replace(/\s+/g, '')}`,
    },
    {
      icon: Mail,
      label: 'E-mail',
      value: settings.contact_email,
      hint: 'Réponse indicative sous 24 h ouvrées',
      href: `mailto:${settings.contact_email}`,
    },
  ];

  return (
    <div className="bg-background pb-20">
      {/* En-tête */}
      <section className="relative overflow-hidden bg-primary-950 py-14 text-white sm:py-18">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-secondary-500/25 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <nav className="flex items-center gap-2 text-[0.78rem] text-primary-100/55" aria-label="Fil d’Ariane">
            <Link to="/" className="transition-colors hover:text-white">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-accent-300">Contact</span>
          </nav>
          <p className="mt-6 inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent-300">
            <span className="h-px w-6 bg-accent-400" aria-hidden="true" />
            Restons en contact
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-[2.2rem] font-semibold leading-[1.08] text-white sm:text-5xl">
            Une question ? Écrivez-nous.
          </h1>
          <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-primary-100/70">
            Notre équipe vous répond pour toute question sur un logement, une visite ou le
            fonctionnement de la plateforme. Formulaire de démonstration : aucun message n’est
            réellement transmis.
          </p>
        </Container>
      </section>

      <Container className="mt-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Formulaire */}
          <section className="rounded-3xl border border-primary-900/8 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 text-accent-400">
                <MessageSquareText className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-900">
                  Envoyer un message
                </h2>
                <p className="mt-1 text-sm text-ink/55">
                  Tous les champs sont obligatoires. Réponse indicative sous 24 h ouvrées.
                </p>
              </div>
            </div>

            {sent && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3.5 text-sm text-secondary-900">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary-600" aria-hidden="true" />
                <p>
                  Votre message a bien été « envoyé » (simulation de démonstration). Aucun e-mail
                  réel n’a été expédié.
                </p>
              </div>
            )}

            <form onSubmit={(event) => void onSubmit(event)} className="mt-6 flex flex-col gap-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nom complet"
                  required
                  placeholder="Ex. : Grâce Loubaki"
                  autoComplete="name"
                  error={errors.full_name?.message}
                  {...register('full_name')}
                />
                <Input
                  label="Adresse e-mail"
                  type="email"
                  required
                  placeholder="vous@exemple.cg"
                  autoComplete="email"
                  leftIcon={<Mail className="size-4" aria-hidden="true" />}
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <Select
                label="Objet de votre message"
                required
                options={SUBJECTS.map((item) => ({ value: item.value, label: item.label }))}
                error={errors.subject?.message}
                {...register('subject')}
              />

              <Textarea
                label="Votre message"
                required
                rows={6}
                placeholder="Décrivez votre demande en quelques lignes…"
                hint="20 caractères minimum, 1 000 caractères maximum."
                error={errors.message?.message}
                {...register('message')}
              />

              <div className="flex items-start gap-2.5 rounded-xl border border-accent-200/70 bg-accent-50/70 px-3.5 py-3 text-[0.8rem] leading-relaxed text-ink/70">
                <Info className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
                <p>
                  Formulaire de démonstration : les informations saisies ne quittent pas votre
                  navigateur et aucun message n’est réellement envoyé.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[0.76rem] text-ink/45">
                  Version de démonstration — annonces, prix et comptes sont fictifs.
                </p>
                <Button
                  type="submit"
                  loading={isSubmitting}
                  leftIcon={<Send className="size-4" aria-hidden="true" />}
                  className="shrink-0"
                >
                  Envoyer le message
                </Button>
              </div>
            </form>
          </section>

          {/* Coordonnées + carte */}
          <div className="flex flex-col gap-5">
            <div className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-soft">
              <div className="relative h-44">
                <img
                  src={CITY_IMAGES.avenue.url}
                  alt="Avenue Amilcar Cabral à Brazzaville — photo illustrative"
                  className="size-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary-950/80 via-primary-950/10 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-accent-300">
                      Brazzaville
                    </p>
                    <p className="font-display text-lg font-semibold">Avenue Amilcar Cabral</p>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.64rem] font-medium backdrop-blur">
                    Photo illustrative
                  </span>
                </div>
              </div>

              <ul className="divide-y divide-line">
                {contactCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <li key={card.label} className="flex items-start gap-3.5 px-5 py-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
                        <Icon className="size-[1.1rem]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink/45">
                          {card.label}
                        </p>
                        {card.href ? (
                          <a
                            href={card.href}
                            className="mt-0.5 block break-words text-sm font-semibold text-primary-900 hover:text-secondary-700"
                          >
                            {card.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-sm font-semibold text-primary-900">{card.value}</p>
                        )}
                        <p className="mt-0.5 text-[0.76rem] text-ink/50">{card.hint}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-primary-900">
                <Clock className="size-[1.1rem] text-secondary-600" aria-hidden="true" />
                Horaires d’accueil
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink/60">Lundi – vendredi</dt>
                  <dd className="font-semibold text-primary-900">8h00 – 17h00</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink/60">Samedi</dt>
                  <dd className="font-semibold text-primary-900">9h00 – 13h00</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink/60">Dimanche</dt>
                  <dd className="font-medium text-ink/45">Fermé</dd>
                </div>
              </dl>
              <p className="mt-3 border-t border-line pt-3 text-[0.76rem] leading-relaxed text-ink/45">
                Horaires fictifs de démonstration. Aucune permanence physique n’est assurée.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <section className="mt-14">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Questions fréquentes</p>
            <h2 className="mt-3 text-3xl font-semibold text-primary-900">Vous vous demandez peut-être…</h2>
          </div>
          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-primary-900/8 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(18,60,50,0.03)] open:shadow-soft"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[0.95rem] font-semibold text-primary-900 [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown
                    className="size-4 shrink-0 text-secondary-600 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink/62">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
