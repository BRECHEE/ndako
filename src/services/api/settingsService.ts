/**
 * Service des paramètres de la plateforme et de la réinitialisation de la démo.
 * Endpoints prévus : GET /settings, PUT /settings (admin).
 */

import { defaultSettings } from '@/data';
import { isValidEmail } from '@/utils/validators';
import type { PlatformSettings } from '@/types/common';
import type { User } from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import {
  clone,
  mutateDb,
  nowIso,
  readDb,
  recordActivity,
  resetDemoDatabase,
  simulateLatency,
} from '@/services/mock/mockDatabase';

export type SettingsInput = Omit<PlatformSettings, 'updated_at'>;

const SETTING_LABELS: Record<keyof SettingsInput, string> = {
  platform_name: 'nom de la plateforme',
  tagline: 'slogan',
  contact_email: 'e-mail de contact',
  contact_phone: 'téléphone de contact',
  contact_address: 'adresse de contact',
};

export const settingsService = {
  async get(): Promise<PlatformSettings> {
    if (!USE_MOCK_API) {
      return apiClient.get<PlatformSettings>('/settings');
    }
    await simulateLatency(60, 140);
    return clone(readDb().settings);
  },

  async update(actor: User, input: SettingsInput): Promise<PlatformSettings> {
    if (!USE_MOCK_API) {
      return apiClient.put<PlatformSettings>('/settings', input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut modifier les paramètres.');
      }
      const name = input.platform_name.trim();
      if (name.length < 2 || name.length > 40) {
        throw new Error('Le nom de la plateforme doit contenir entre 2 et 40 caractères.');
      }
      if (!isValidEmail(input.contact_email)) {
        throw new Error('L’adresse e-mail de contact est invalide.');
      }
      if (input.contact_phone.trim().length < 6) {
        throw new Error('Le téléphone de contact est invalide.');
      }
      if (input.contact_address.trim().length < 5) {
        throw new Error('L’adresse de contact est invalide.');
      }
      if (input.tagline.trim().length < 5) {
        throw new Error('Le slogan doit contenir au moins 5 caractères.');
      }

      const previous = database.settings;
      const changed = (Object.keys(SETTING_LABELS) as (keyof SettingsInput)[]).filter(
        (key) => previous[key] !== input[key].trim(),
      );
      database.settings = {
        platform_name: name,
        tagline: input.tagline.trim(),
        contact_email: input.contact_email.trim().toLowerCase(),
        contact_phone: input.contact_phone.trim(),
        contact_address: input.contact_address.trim(),
        updated_at: nowIso(),
      };

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'settings.updated',
        entity_type: 'settings',
        entity_id: 'platform',
        description: `${actor.first_name} ${actor.last_name} a mis à jour les paramètres de la plateforme${
          changed.length > 0 ? ` (${changed.map((key) => SETTING_LABELS[key]).join(', ')})` : ''
        }.`,
      });

      return clone(database.settings);
    });
  },

  /** Réinitialise les données de démonstration (annonces, visites, quartiers, comptes, favoris…). */
  async resetDemoData(): Promise<void> {
    if (!USE_MOCK_API) {
      throw new Error('La réinitialisation de démonstration est désactivée hors mode démo.');
    }
    await simulateLatency(200, 320);
    resetDemoDatabase();
  },
};

export { defaultSettings };
