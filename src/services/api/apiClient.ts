/**
 * Client HTTP prêt pour l'API REST Laravel/MySQL.
 *
 * Par défaut, l'application fonctionne en mode DÉMONSTRATION (`VITE_USE_MOCK_API=true`) :
 * les services résolvent les données fictives localement, sans aucun appel réseau.
 *
 * Pour brancher une vraie API : créer un fichier `.env` avec
 *   VITE_USE_MOCK_API=false
 *   VITE_API_URL=https://api.exemple.cg/api
 * puis implémenter les endpoints REST documentés dans chaque service.
 */

import { localStorageService, STORAGE_KEYS } from '@/services/storage/localStorageService';

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api';

export const USE_MOCK_API: boolean =
  ((import.meta.env.VITE_USE_MOCK_API as string | undefined) ?? 'true') !== 'false';

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  params?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

interface StoredSession {
  token: string;
  user_id: string;
}

function buildUrl(path: string, params?: Record<string, QueryValue>): string {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return url;
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `${url}?${query}` : url;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  options?: RequestOptions,
): Promise<T> {
  const session = localStorageService.get<StoredSession>(STORAGE_KEYS.session);
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options?.params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options?.signal,
    });
  } catch {
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion.', 0);
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload: unknown = response.status === 204 ? null : isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const record = (payload ?? {}) as { message?: string; errors?: Record<string, string[]> };
    const firstFieldError = record.errors ? Object.values(record.errors)[0]?.[0] : undefined;
    throw new ApiError(
      firstFieldError ?? record.message ?? `La requête a échoué (${response.status}).`,
      response.status,
      payload,
    );
  }

  return payload as T;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, body, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, undefined, options),
};
