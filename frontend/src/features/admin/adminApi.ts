import { api } from '@/services/api';

export type PagedQuery = { limit?: number; page?: number };

export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    adminDashboard: build.query<any, void>({
      query: () => ({ url: '/admin/dashboard', method: 'GET' }),
      providesTags: ['Admin'],
    }),
    adminUsers: build.query<any, (PagedQuery & { role?: string; verified?: boolean; banned?: boolean }) | void>({
      query: (params) => ({ url: '/admin/users', method: 'GET', params: params ?? {} }),
      providesTags: ['Users'],
    }),
    adminUpdateUser: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/admin/users/${id}`, method: 'PUT' }),
      invalidatesTags: ['Users'],
    }),
    adminMasters: build.query<any, (PagedQuery & { verified?: boolean; featured?: boolean; tariff?: string }) | void>({
      query: (params) => ({ url: '/admin/masters', method: 'GET', params: params ?? {} }),
      providesTags: ['Masters'],
    }),
    adminUpdateMaster: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/admin/masters/${id}`, method: 'PUT' }),
      invalidatesTags: ['Masters', 'Master'],
    }),
    adminLeads: build.query<any, (PagedQuery & { status?: string; dateFrom?: string; dateTo?: string }) | void>({
      query: (params) => ({ url: '/admin/leads', method: 'GET', params: params ?? {} }),
      providesTags: ['Leads'],
    }),
    adminReviews: build.query<any, (PagedQuery & { status?: string }) | void>({
      query: (params) => ({ url: '/admin/reviews', method: 'GET', params: params ?? {} }),
      providesTags: ['Reviews'],
    }),
    adminModerateReview: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/admin/reviews/${id}/moderate`, method: 'PUT' }),
      invalidatesTags: ['Reviews'],
    }),
    adminPayments: build.query<any, (PagedQuery & { status?: string }) | void>({
      query: (params) => ({ url: '/admin/payments', method: 'GET', params: params ?? {} }),
      providesTags: ['Payments'],
    }),
    adminAnalytics: build.query<any, { timeframe?: 'day' | 'week' | 'month' } | void>({
      query: (params) => ({ url: '/admin/analytics', method: 'GET', params: params ?? {} }),
      providesTags: ['Analytics'],
    }),
    adminCreateBackup: build.mutation<any, void>({
      query: () => ({ url: '/admin/backup', method: 'POST' }),
      invalidatesTags: ['Admin'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(adminApi.util.invalidateTags(['Admin']));
        } catch {
        }
      },
    }),
    adminListBackups: build.query<any, void>({
      query: () => ({ url: '/admin/backups', method: 'GET' }),
      providesTags: ['Admin'],
    }),
    adminSystemInfo: build.query<any, void>({
      query: () => ({ url: '/admin/system/info', method: 'GET' }),
    }),
    adminInvalidateTariffsCache: build.mutation<{ invalidated: number }, void>({
      query: () => ({ url: '/admin/cache/tariffs/invalidate', method: 'POST' }),
      invalidatesTags: ['Tariffs'],
    }),
  }),
});

export const {
  useAdminDashboardQuery,
  useAdminUsersQuery,
  useAdminUpdateUserMutation,
  useAdminMastersQuery,
  useAdminUpdateMasterMutation,
  useAdminLeadsQuery,
  useAdminReviewsQuery,
  useAdminModerateReviewMutation,
  useAdminPaymentsQuery,
  useAdminAnalyticsQuery,
  useAdminCreateBackupMutation,
  useAdminListBackupsQuery,
  useAdminSystemInfoQuery,
  useAdminInvalidateTariffsCacheMutation,
} = adminApi;
