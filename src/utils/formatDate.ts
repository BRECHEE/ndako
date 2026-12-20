/** Formatage et manipulation des dates (locale fr-FR). */

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  // Une date "YYYY-MM-DD" est interprétée en heure locale (pas UTC) pour éviter les décalages.
  if (DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "12 novembre 2026" */
export function formatDate(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return capitalize(
    new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
      date,
    ),
  );
}

/** "12 nov. 2026" */
export function formatDateShort(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .replace('.', '');
}

/** "12 nov. 2026 · 14:32" */
export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  const day = formatDateShort(date);
  const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(date);
  return `${day} · ${time}`;
}

/** "lundi 22 décembre 2026" (pour les dates de visite "YYYY-MM-DD"). */
export function formatVisitDate(value: string | Date, options: { short?: boolean } = {}): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return capitalize(
    new Intl.DateTimeFormat(
      'fr-FR',
      options.short
        ? { weekday: 'short', day: 'numeric', month: 'short' }
        : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    )
      .format(date)
      .replace('.', ''),
  );
}

/** "09:00" → "09h00" */
export function formatTimeSlot(time: string): string {
  return time.replace(':', 'h');
}

/** Date relative compacte : "à l'instant", "il y a 12 min", "il y a 3 h", "hier", "il y a 4 j". */
export function formatRelativeTime(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const future = diffMs < 0;
  const absMinutes = Math.round(Math.abs(diffMs) / 60_000);

  if (absMinutes < 1) return "à l'instant";
  if (absMinutes < 60) {
    const label = `il y a ${absMinutes} min`;
    return future ? `dans ${absMinutes} min` : label;
  }
  const hours = Math.round(absMinutes / 60);
  if (hours < 24) {
    return future ? `dans ${hours} h` : `il y a ${hours} h`;
  }
  const days = Math.round(hours / 24);
  if (days === 1) return future ? 'demain' : 'hier';
  if (days < 30) return future ? `dans ${days} j` : `il y a ${days} j`;
  return formatDateShort(date);
}

/** "Aujourd'hui" en toutes lettres : "samedi 20 décembre 2026". */
export function formatToday(date: Date = new Date()): string {
  return capitalize(
    new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date),
  );
}

/** Date locale au format "YYYY-MM-DD" (compatible <input type="date">). */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Retourne une nouvelle date décalée de `days` jours (sans muter l'originale). */
export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Vrai si la date "YYYY-MM-DD" est strictement postérieure à aujourd'hui. */
export function isFutureDate(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) return false;
  const candidate = toDate(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return candidate.getTime() > today.getTime();
}

/** Vrai si la date "YYYY-MM-DD" est aujourd'hui ou dans le futur. */
export function isTodayOrFuture(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) return false;
  const candidate = toDate(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return candidate.getTime() >= today.getTime();
}

/** Clé "YYYY-MM" pour regrouper des dates par mois. */
export function monthKey(value: string | Date): string {
  const date = toDate(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** "2026-12" → "déc. 2026" */
export function formatMonthKey(key: string): string {
  const [year, month] = key.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, 1);
  return new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' })
    .format(date)
    .replace('.', '');
}
