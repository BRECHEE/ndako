/** Validateurs partagés (formulaires React Hook Form + Zod). */

import { z } from 'zod';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normalise un numéro congolais : supprime espaces et séparateurs,
 * retire l'indicatif +242 / 00242 puis garantit le 0 initial.
 * "06 123 4567" → "061234567" ; "+242 06 123 4567" → "061234567".
 */
export function normalizePhone(raw: string): string {
  let digits = raw.replace(/[^\d+]/g, '');
  digits = digits.replace(/^\+?242/, '').replace(/^00242/, '');
  digits = digits.replace(/\D/g, '');
  if (digits.length === 8) digits = `0${digits}`;
  return digits;
}

/** Numéros mobiles et fixes de la République du Congo (9 chiffres, 0 + 8 chiffres). */
export function isValidCongoPhone(raw: string): boolean {
  return /^0[01256]\d{7}$/.test(normalizePhone(raw));
}

/** Affichage lisible : "061234567" → "+242 06 123 4567". */
export function formatPhoneDisplay(raw: string): string {
  const normalized = normalizePhone(raw);
  if (!/^0\d{8}$/.test(normalized)) return raw;
  return `+242 ${normalized.slice(0, 2)} ${normalized.slice(2, 5)} ${normalized.slice(5, 8)} ${normalized.slice(8)}`;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** "Moungali Nord" → "moungali-nord" */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Champs Zod réutilisables (messages en français)                     */
/* ------------------------------------------------------------------ */

export const emailField = z
  .string()
  .trim()
  .min(1, "L'adresse e-mail est requise.")
  .refine(isValidEmail, 'Adresse e-mail invalide.');

export const phoneField = z
  .string()
  .trim()
  .min(1, 'Le numéro de téléphone est requis.')
  .refine(
    isValidCongoPhone,
    'Numéro invalide. Exemple : 06 123 4567 ou +242 06 123 4567.',
  );

export const passwordField = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .regex(/[A-Za-z]/, 'Le mot de passe doit contenir au moins une lettre.')
  .regex(/\d/, 'Le mot de passe doit contenir au moins un chiffre.');

export const firstNameField = z
  .string()
  .trim()
  .min(2, 'Le prénom doit contenir au moins 2 caractères.')
  .max(50, 'Le prénom est trop long.');

export const lastNameField = z
  .string()
  .trim()
  .min(2, 'Le nom doit contenir au moins 2 caractères.')
  .max(50, 'Le nom est trop long.');
