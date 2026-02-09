import { api } from '@/services/api';
import { env } from '@/services/env';
import type { LoginDto, RegisterDto, RefreshTokenDto, MeResponse } from '@/types';
import { setMe, setTokens, clearAuth } from './authSlice';
import { persistRefreshToken, setLogoutFlag } from './persist';

function extractTokens(resp: any): { accessToken?: string; refreshToken?: string } {
  const d= resp?.data ?? resp;

  const accessToken = d?.accessToken ?? d?.access_token ?? d?.token;
  const refreshToken = d?.refreshToken ?? d?.refresh_token;
  return {
    accessToken: accessToken ? String(accessToken) : undefined,
    refreshToken: refreshToken ? String(refreshToken) : undefined,
  };
}

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    authRegister: build.mutation<any, RegisterDto>({
      query: (body) => ({ url: '/auth/register', method: 'POST', data: body }),
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const t = extractTokens(data);

          if (t.accessToken) {
            const refreshToken = env.useHttpOnly ? '' : (t.refreshToken ?? '');
            dispatch(setTokens({ accessToken: t.accessToken, refreshToken }));
            if (t.refreshToken) persistRefreshToken(String(t.refreshToken));
            await dispatch(authApi.endpoints.authMe.initiate(undefined, { forceRefetch: true }) as any).unwrap();
          }
        } catch {
        }
      },
    }),

    authRegistrationOptions: build.query<any, void>({
      query: () => ({ url: '/auth/registration-options', method: 'GET' }),
    }),

    authEarlyBirdStatus: build.query<{ isActive: boolean; remainingSlots: number; totalSlots: number }, void>({
      query: () => ({ url: '/auth/early-bird-status', method: 'GET' }),
      transformResponse: (response: any) => {
        return response?.data ?? response;
      },
    }),

    authLogin: build.mutation<any, LoginDto>({
      query: (body) => ({ url: '/auth/login', method: 'POST', data: body }),
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const t = extractTokens(data);

          if (t.accessToken) {
            const refreshToken = env.useHttpOnly ? '' : (t.refreshToken ?? '');
            dispatch(setTokens({ accessToken: t.accessToken, refreshToken }));
            if (t.refreshToken) persistRefreshToken(String(t.refreshToken));
            try {
              await dispatch(authApi.endpoints.authMe.initiate(undefined, { forceRefetch: true }) as any);
            } catch (meError) {
              console.error('Failed to fetch user profile after login:', meError);
            }
          }
        } catch (error) {
          console.error('Login error:', error);
        }
      },
    }),

    authRefresh: build.mutation<any, RefreshTokenDto>({
      query: (body) => ({ url: '/auth/refresh', method: 'POST', data: body ?? {} }),
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;
          const t = extractTokens(data);

          if (t.accessToken) {
            const state = getState() as any;
            const prevRefresh = state.auth.tokens?.refreshToken ?? '';
            const refreshToken = env.useHttpOnly ? '' : (t.refreshToken ?? prevRefresh);
            dispatch(setTokens({ accessToken: t.accessToken, refreshToken }));
            if (t.refreshToken) persistRefreshToken(String(t.refreshToken));

            try {
              await dispatch(authApi.endpoints.authMe.initiate(undefined, { forceRefetch: true }) as any).unwrap();
            } catch (meError: any) {
              const errStatus = meError?.status || meError?.originalStatus;
              if (errStatus === 401 || errStatus === 403) {
                dispatch(clearAuth());
                persistRefreshToken(null);
              }
            }
          } else {
            dispatch(clearAuth());
            persistRefreshToken(null);
          }
        } catch {
          dispatch(clearAuth());
          persistRefreshToken(null);
        }
      },
    }),

    authLogout: build.mutation<any, RefreshTokenDto>({
      query: (body) => ({ url: '/auth/logout', method: 'POST', data: body ?? {} }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        dispatch(api.util.resetApiState());
        dispatch(clearAuth());
        persistRefreshToken(null);
        setLogoutFlag();
        try {
          await queryFulfilled;
        } catch {

        }
      },
    }),

    authMe: build.query<MeResponse, void>({
      query: () => ({ url: '/auth/me', method: 'GET' }),
      providesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;
          const raw = (data as any)?.data ?? data;
          const me = raw?.user ?? raw; 
          
          if (me && me.role) {
            dispatch(setMe(me));
          } else {
            console.warn('authMe: No role in response', me);
          }
        } catch (error) {
          const state = getState() as any;
          const isAuthed = Boolean(state.auth.tokens?.accessToken);
          
          if (!isAuthed) {
            return;
          }
          
          const err = error as any;
          if (err?.status === 401 || err?.status === 403) {
            dispatch(setMe(null));
          }
        }
      },
    }),

    forgotPassword: build.mutation<any, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', data: body }),
    }),

    resetPassword: build.mutation<any, { token: string; password: string }>({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', data: body }),
    }),
  }),
});

export const {
  useAuthRegisterMutation,
  useAuthRegistrationOptionsQuery,
  useAuthEarlyBirdStatusQuery,
  useAuthLoginMutation,
  useAuthRefreshMutation,
  useAuthLogoutMutation,
  useAuthMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
