import { apiRequest, setApiAccessToken } from '@/api/client';
import { persistRefreshToken } from '@/store/persist';
import type { LoginDto, RegisterDto, MeResponse, RefreshTokenDto } from '@/types/auth';
import type { AppDispatch } from '@/store';
import { setTokens, setMe, clearAuth } from '@/store/authSlice';
import { env } from '@/env';

function extractTokens(resp: unknown): { accessToken?: string; refreshToken?: string } {
  const d = (resp as { data?: unknown })?.data ?? resp;
  const o = d as Record<string, unknown>;
  const accessToken = (o?.accessToken ?? o?.access_token ?? o?.token) as string | undefined;
  const refreshToken = (o?.refreshToken ?? o?.refresh_token) as string | undefined;
  return {
    accessToken: accessToken ? String(accessToken) : undefined,
    refreshToken: refreshToken ? String(refreshToken) : undefined,
  };
}

export async function login(dispatch: AppDispatch, body: LoginDto): Promise<boolean> {
  const res = await apiRequest<unknown>({ url: '/auth/login', method: 'POST', data: body });
  const t = extractTokens(res);
  if (!t.accessToken) return false;
  const refresh = env.useHttpOnly ? '' : (t.refreshToken ?? '');
  dispatch(setTokens({ accessToken: t.accessToken, refreshToken: refresh }));
  if (t.refreshToken) await persistRefreshToken(t.refreshToken);
  setApiAccessToken(t.accessToken);
  const meRes = await apiRequest<{ data?: MeResponse }>({ url: '/auth/me', method: 'GET' });
  const me = meRes.data?.data ?? (meRes.data as MeResponse);
  if (me) dispatch(setMe(me));
  return true;
}

export async function register(dispatch: AppDispatch, body: RegisterDto): Promise<boolean> {
  const res = await apiRequest<unknown>({ url: '/auth/register', method: 'POST', data: body });
  const t = extractTokens(res);
  if (!t.accessToken) return false;
  const refresh = env.useHttpOnly ? '' : (t.refreshToken ?? '');
  dispatch(setTokens({ accessToken: t.accessToken, refreshToken: refresh }));
  if (t.refreshToken) await persistRefreshToken(t.refreshToken);
  setApiAccessToken(t.accessToken);
  const meRes = await apiRequest<{ data?: MeResponse }>({ url: '/auth/me', method: 'GET' });
  const me = meRes.data?.data ?? (meRes.data as MeResponse);
  if (me) dispatch(setMe(me));
  return true;
}

export async function fetchMe(dispatch: AppDispatch): Promise<MeResponse | null> {
  const res = await apiRequest<{ data?: MeResponse }>({ url: '/auth/me', method: 'GET' });
  const me = res.data?.data ?? (res.data as MeResponse);
  if (me) dispatch(setMe(me));
  return me ?? null;
}

export async function refreshTokens(dispatch: AppDispatch, refreshToken: string): Promise<boolean> {
  const payload: RefreshTokenDto = { refreshToken };
  const res = await apiRequest<unknown>({
    url: '/auth/refresh',
    method: 'POST',
    data: payload,
  });
  const t = extractTokens(res);
  if (!t.accessToken) {
    dispatch(clearAuth());
    await persistRefreshToken(null);
    setApiAccessToken(null);
    return false;
  }
  const newRefresh = t.refreshToken ?? refreshToken;
  dispatch(setTokens({ accessToken: t.accessToken, refreshToken: newRefresh }));
  if (t.refreshToken) await persistRefreshToken(t.refreshToken);
  setApiAccessToken(t.accessToken);
  return true;
}

export async function logout(dispatch: AppDispatch): Promise<void> {
  try {
    await apiRequest({ url: '/auth/logout', method: 'POST' });
  } catch {
    // ignore
  }
  dispatch(clearAuth());
  await persistRefreshToken(null);
  setApiAccessToken(null);
}
