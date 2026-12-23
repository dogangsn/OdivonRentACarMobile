import { appVersion, env } from '@/config/env';
import { Platform } from 'react-native';

import type { ApiEnvelope, ApiErrorBody } from './types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type TokenProvider = () => Promise<string | null>;
let tokenProvider: TokenProvider = async () => null;

/** Oturum katmanı, her istekte güncel Firebase ID token'ını verecek fonksiyonu buraya bağlar. */
export function setTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

export type Query = Record<string, string | number | boolean | undefined | null>;

function buildUrl(path: string, query?: Query): string {
  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return `${env.apiBaseUrl}${path}${params.length ? `?${params.join('&')}` : ''}`;
}

async function request<T>(method: string, path: string, options: { query?: Query; body?: unknown } = {}): Promise<T> {
  const token = await tokenProvider();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Client-Version': appVersion,
    'X-Client-Platform': Platform.OS,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.');
  }

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | ApiErrorBody | null;
  if (!response.ok || !payload || payload.success !== true) {
    const error = payload && payload.success === false ? payload.error : null;
    throw new ApiError(response.status, error?.code ?? `HTTP_${response.status}`, error?.message ?? 'Beklenmeyen bir hata oluştu.');
  }
  return payload.data;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body: body ?? {} }),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, { body }),
};
