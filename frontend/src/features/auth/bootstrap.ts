import type { Store } from '@reduxjs/toolkit';
import { loadPersistedRefreshToken, persistRefreshToken } from './persist';
import { setTokens, clearAuth, setRestoring } from './authSlice';
import { authApi } from './authApi';

export async function bootstrapAuth(store: Store) {
  const rt = loadPersistedRefreshToken();
  if (!rt) {
    store.dispatch(setRestoring(false));
    return;
  }

  store.dispatch(setRestoring(true));
  store.dispatch(setTokens({ accessToken: '', refreshToken: rt } as any));

  try {
    const result = await store.dispatch(
      authApi.endpoints.authRefresh.initiate({ refreshToken: rt }) as any
    );
    
    if (result.error) {
      const errorStatus = (result.error as any)?.status;
      if (errorStatus === 401 || errorStatus === 403) {
        console.error('Bootstrap auth: Invalid refresh token', result.error);
        store.dispatch(clearAuth());
        persistRefreshToken(null);
      } else {
        console.warn('Bootstrap auth: Temporary error, keeping session', result.error);
      }
    } else {
      const state = store.getState() as any;
      if (!state.auth.tokens?.accessToken) {
        console.warn('Bootstrap auth: Tokens not set, but no error - backend might not be ready');
      }
    }
  } catch (e: any) {
    const errorStatus = e?.status || e?.response?.status;
    if (errorStatus === 401 || errorStatus === 403) {
      console.error('Bootstrap auth: Authentication error', e);
      store.dispatch(clearAuth());
      persistRefreshToken(null);
    } else {
      console.warn('Bootstrap auth: Network or temporary error, keeping session', e);
    }
  } finally {
    store.dispatch(setRestoring(false));
  }
}