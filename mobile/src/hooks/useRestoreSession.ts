import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadPersistedRefreshToken } from '@/store/persist';
import { refreshTokens, fetchMe } from '@/api/auth';
import { setApiAccessToken } from '@/api/client';
import { setRestoring } from '@/store/authSlice';
import type { AppDispatch } from '@/store';
import type { RootState } from '@/store';

export function useRestoreSession() {
  const dispatch = useDispatch<AppDispatch>();
  const { tokens, restoring } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      if (tokens?.accessToken) {
        setApiAccessToken(tokens.accessToken);
        await fetchMe(dispatch);
        if (!cancelled) dispatch(setRestoring(false));
        return;
      }
      const refresh = await loadPersistedRefreshToken();
      if (!refresh || cancelled) {
        dispatch(setRestoring(false));
        return;
      }
      const ok = await refreshTokens(dispatch, refresh);
      if (!cancelled) dispatch(setRestoring(false));
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  return { restoring };
}
