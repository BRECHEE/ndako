import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Info,
  Mail,
  ShieldCheck,
  TriangleAlert,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { ButtonLink } from './Button';
import { Container } from './Container';

export interface LegalHighlight {
  value: string;
  label: string;
}

export interface LegalSection {
  id: string;
  title: string;
  icon: LucideIcon;
  content: ReactNode;
}

interface LegalPageLayoutProps {
  /** Libellé de la page (fil d’Ariane et navigation). */
  pageLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  highlights: LegalHighlight[];
  sections: LegalSection[];
  otherPage: { to: string; label: string; description: string };
  contactEmail: string;
}

const CALLOUT_STYLES = {
  info: 'border-primary-900/8 bg-background/80',
  accent: 'border-accent-200 bg-accent-50/70',
  safe: 'border-secondary-100 bg-secondary-50/60',
} as const;

const CALLOUT_ICONS = {
  info: Info,
  accent: TriangleAlert,
  safe: ShieldCheck,
} as const;

const CALLOUT_ICON_STYLES = {
  info: 'text-secondary-700',
  accent: 'text-accent-700',
  safe: 'text-secondary-600',
} as const;

/**
 * Coquille éditoriale commune aux pages légales (confidentialité, cookies) :
 * bandeau vert profond, sommaire collant, sections numérotées et bloc contact.
 */
export function LegalPageLayout({
  pageLabel,
  eyebrow,
  title,
  description,
  icon: PageIcon,
  highlights,
  sections,
  otherPage,
  contactEmail,
}: LegalPageLayoutProps) {
  return (
    <div className="bg-background pb-20">
      {/* Bandeau éditorial */}
      <section className="relative overflow-hidden bg-primary-950 pb-14 pt-8 text-white sm:pb-16 sm:pt-10">
        <div
          className="pointer-events-none absolute -right-24 -top-28 size-[26rem] rounded-full bg-secondary-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-accent-500/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="surface-pattern pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-40 [mask-image:linear-gradient(to_left,black,transparent)] lg:block"
          aria-hidden="true"
        />

        <Container className="relative">
          <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-1.5 text-[0.78rem] text-primary-100/55">
            <Link to="/" className="transition-colors hover:text-white">
              Accueil
            </Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-primary-100/85">{pageLabel}</span>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-accent-300">
                <span className="h-px w-7 bg-accent-400" aria-hidden="true" />
                {eyebrow}
              </p>
              <h1 className="mt-4 max-w-3xl font-display text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.015em] text-white sm:text-[2.9rem]">
                {title}
              </h1>
              <p className="mt-5 max-w-2xl text-[1rem] leading-relaxed text-primary-100/75">{description}</p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[0.74rem] font-medium text-primary-50">
                  <CalendarClock className="size-3.5 text-accent-300" aria-hidden="true" />
                  Dernière mise à jour : décembre 2026
                </span>
                <Link
                  to={otherPage.to}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent-400/30 bg-accent-400/10 px-3.5 py-1.5 text-[0.74rem] font-semibold text-accent-200 transition-colors hover:bg-accent-400/20 hover:text-accent-100"
                >
                  Voir aussi : {otherPage.label}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Repères clés — mobile / tablette */}
              <div className="mt-8 grid grid-cols-3 gap-3 lg:hidden">
                {highlights.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3">
                    <p className="font-display text-xl font-semibold leading-none text-accent-300">{item.value}</p>
                    <p className="mt-1.5 text-[0.68rem] leading-snug text-primary-100/70">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Carte repères — bureau */}
            <div className="relative hidden lg:block">
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
                <div
                  className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-accent-400/20 blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative flex items-center justify-between">
                  <span className="grid size-13 place-items-center rounded-2xl bg-accent-400/15 text-accent-300">
                    <PageIcon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-primary-100/45">
                    Repères clés
                  </span>
                </div>
                <ul className="relative mt-5 space-y-4">
                  {highlights.map((item) => (
                    <li key={item.label} className="flex items-baseline gap-3.5 border-t border-white/10 pt-4 first:border-0 first:pt-0">
                      <span className="w-16 shrink-0 font-display text-[1.7rem] font-semibold leading-none text-accent-300">
                        {item.value}
                      </span>
                      <span className="text-[0.84rem] leading-snug text-primary-100/75">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Sommaire + contenu */}
      <Container className="mt-10 lg:mt-14">
        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[268px_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <nav
              aria-label="Sommaire de la page"
              className="rounded-3xl border border-primary-900/8 bg-white p-4 shadow-soft sm:p-5"
            >
              <p className="px-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink/45">Sommaire</p>
              <ol className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:mt-4 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
                {sections.map((section, index) => (
                  <li key={section.id} className="shrink-0">
                    <a
                      href={`#${section.id}`}
                      className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-primary-900/8 px-3 py-1.5 text-[0.8rem] font-medium text-ink/65 transition-colors hover:border-secondary-200 hover:bg-primary-50 hover:text-primary-900 lg:whitespace-normal lg:border-0 lg:rounded-xl lg:px-3 lg:py-2"
                    >
                      <span className="text-[0.68rem] font-semibold tabular-nums text-ink/35">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="mt-4 hidden rounded-3xl border border-primary-900/8 bg-white p-5 shadow-soft lg:block">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink/45">Document associé</p>
              <p className="mt-2.5 font-display text-lg font-semibold leading-snug text-primary-900">
                {otherPage.label}
              </p>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink/60">{otherPage.description}</p>
              <Link
                to={otherPage.to}
                className="mt-3.5 inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-secondary-700 transition-colors hover:text-secondary-800"
              >
                Consulter
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="space-y-5">
              {sections.map((section, index) => {
                const SectionIcon = section.icon;
                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-28 rounded-3xl border border-primary-900/8 bg-white p-5 shadow-[0_1px_2px_rgba(18,60,50,0.04),0_14px_34px_-28px_rgba(18,60,50,0.28)] sm:p-8"
                  >
                    <header className="flex items-center gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-800 font-display text-[0.95rem] font-semibold text-accent-400">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="min-w-0 flex-1 font-display text-[1.3rem] font-semibold leading-snug text-primary-900 sm:text-[1.45rem]">
                        {section.title}
                      </h2>
                      <span className="hidden size-10 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-700 sm:grid">
                        <SectionIcon className="size-[1.1rem]" aria-hidden="true" />
                      </span>
                    </header>
                    <div className="mt-4 space-y-3.5 sm:pl-15">{section.content}</div>
                  </section>
                );
              })}
            </div>

            {/* Bloc contact */}
            <section className="mt-6 flex flex-col gap-5 rounded-3xl border border-accent-200 bg-accent-50/70 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-accent-700 shadow-sm">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-primary-900">
                    Une question sur ce document ?
                  </h2>
                  <p className="mt-1.5 text-[0.9rem] leading-relaxed text-ink/65">
                    Écrivez-nous à{' '}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="break-all font-semibold text-secondary-700 underline-offset-2 hover:underline"
                    >
                      {contactEmail}
                    </a>{' '}
                    ou via le formulaire de contact.
                  </p>
                </div>
              </div>
              <ButtonLink
                to="/contact"
                rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
                className="shrink-0"
              >
                Nous contacter
              </ButtonLink>
            </section>
          </div>
        </div>
      </Container>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Éléments de contenu réutilisés par les pages légales               */
/* ------------------------------------------------------------------ */

/** Paragraphe courant. */
export function LegalP({ children }: { children: ReactNode }) {
  return <p className="text-[0.93rem] leading-relaxed text-ink/68">{children}</p>;
}

/** Liste à puces : coche (élément présent / droit) ou croix (élément absent). */
export function LegalList({
  items,
  marker = 'check',
}: {
  items: ReactNode[];
  marker?: 'check' | 'cross';
}) {
  const MarkerIcon = marker === 'check' ? CheckCircle2 : XCircle;
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2.5 text-[0.92rem] leading-relaxed text-ink/68">
          <MarkerIcon
            className={cn(
              'mt-0.5 size-4 shrink-0',
              marker === 'check' ? 'text-secondary-600' : 'text-red-500/75',
            )}
            aria-hidden="true"
          />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Encadré d’information, d’alerte ou de rappel de confidentialité. */
export function LegalCallout({
  tone = 'info',
  children,
}: {
  tone?: keyof typeof CALLOUT_STYLES;
  children: ReactNode;
}) {
  const Icon = CALLOUT_ICONS[tone];
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-[0.87rem] leading-relaxed text-ink/70',
        CALLOUT_STYLES[tone],
      )}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', CALLOUT_ICON_STYLES[tone])} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Nom de clé technique ou valeur littérale (localStorage, en-tête HTTP…). */
export function LegalCode({ children }: { children: ReactNode }) {
  return (
    <code className="break-all rounded-md bg-primary-50 px-1.5 py-0.5 font-mono text-[0.82em] font-medium text-primary-900">
      {children}
    </code>
  );
}
