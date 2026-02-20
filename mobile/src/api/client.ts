import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { env } from '@/env';

export type ApiError = {
  status?: number;
  data?: unknown;
};

const instance = axios.create({
  baseURL: env.apiUrl,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

let accessToken: string | null = null;

export function setApiAccessToken(token: string | null) {
  accessToken = token;
}

export function getApiAccessToken(): string | null {
  return accessToken;
}

instance.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

instance.interceptors.response.use(
  (r) => r,
  (err: AxiosError) => {
    return Promise.reject(err);
  }
);

export async function apiRequest<T = unknown>(
  config: AxiosRequestConfig
): Promise<{ data: T }> {
  const res = await instance.request<T>(config);
  return { data: res.data };
}

export function isApiError(e: unknown): e is { response?: { status?: number; data?: unknown } } {
  return axios.isAxiosError(e);
}

export function getErrorMessage(e: unknown): string {
  if (!isApiError(e)) return 'Неизвестная ошибка';
  const d = e.response?.data as { message?: string } | undefined;
  if (d && typeof d.message === 'string') return d.message;
  if (e.response?.status === 502) return 'Сервер временно недоступен';
  if (e.response?.status === 503) return 'Сервис перегружен';
  if (e.response?.status && e.response.status >= 500) return 'Ошибка сервера';
  return 'Нет соединения. Проверьте интернет.';
}
