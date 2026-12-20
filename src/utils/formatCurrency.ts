/** Formatage des montants en francs CFA (XAF). */

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
});

/** 280000 → "280 000 FCFA" */
export function formatCurrency(amount: number, options: { suffix?: boolean } = {}): string {
  const { suffix = true } = options;
  const formatted = numberFormatter.format(Math.round(amount)).replace(/\u202f|\u00a0/g, ' ');
  return suffix ? `${formatted} FCFA` : formatted;
}

/** 280000 → "280 000 FCFA / mois" */
export function formatMonthlyPrice(amount: number): string {
  return `${formatCurrency(amount)} / mois`;
}

/** 1 250 000 → "1,25 M FCFA" — utile pour les graphiques et résumés compacts. */
export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000) {
    return `${compactFormatter.format(amount / 1_000_000).replace('.', ',')} M FCFA`;
  }
  if (amount >= 1_000) {
    return `${compactFormatter.format(amount / 1_000).replace('.', ',')} k FCFA`;
  }
  return formatCurrency(amount);
}

/** 320 → "320 m²" */
export function formatSurface(area: number): string {
  return `${numberFormatter.format(area).replace(/\u202f|\u00a0/g, ' ')} m²`;
}
