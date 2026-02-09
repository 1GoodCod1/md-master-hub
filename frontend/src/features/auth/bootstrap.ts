import type { Store } from '@reduxjs/toolkit';
import { env } from '@/services/env';
import { loadPersistedRefreshToken, persistRefreshToken, takeLogoutFlag } from './persist';
import { setTokens, clearAuth, setRestoring } from './authSlice';
import { authApi } from './authApi';

export async function bootstrapAuth(store: Store) {
  const useHttpOnly = env.useHttpOnly;
  const rt = loadPersistedRefreshToken();
  const justLoggedOut = takeLogoutFlag();

  // После явного разлогина не дергаем /auth/refresh при следующем F5 (нет 401 в консоли)
  if (justLoggedOut && !rt) {
    store.dispatch(setRestoring(false));
    return;
  }

  // Без refresh-токена и без httpOnly не дергаем /auth/refresh
  if (!useHttpOnly && !rt) {
    store.dispatch(setRestoring(false));
    return;
  }

  store.dispatch(setRestoring(true));
  if (rt) {
    store.dispatch(setTokens({ accessToken: '', refreshToken: rt } as any));
  }

  try {
    const result = await store.dispatch(
      authApi.endpoints.authRefresh.initiate(
        useHttpOnly ? ({} as any) : { refreshToken: rt ?? '' }
      ) as any
    );

    if (result.error) {
      const errorStatus = (result.error as any)?.status;
      if (errorStatus === 401 || errorStatus === 403) {
        store.dispatch(clearAuth());
        persistRefreshToken(null);
      } else {
        console.warn('Bootstrap auth: Temporary error', result.error);
      }
    } else if (useHttpOnly) {
      persistRefreshToken(null);
    }
  } catch (e: any) {
    if (e?.status === 401 || e?.response?.status === 401) {
      store.dispatch(clearAuth());
      persistRefreshToken(null);
    }
  } finally {
    store.dispatch(setRestoring(false));
  }
}