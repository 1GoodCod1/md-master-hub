import { api } from '@/services/api';
import type { UpdateMasterDto, UpdateNotificationSettingsDto, NotificationSettings } from '@/types';

export type MastersQuery = {
  categoryId?: string;
  cityId?: string;
  search?: string;
  tariffType?: 'BASIC' | 'VIP' | 'PREMIUM';
  isFeatured?: boolean;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  availableNow?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'rating' | 'createdAt' | 'views' | 'leadsCount' | 'price' | 'totalReviews' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
};

export const mastersApi = api.injectEndpoints({
  endpoints: (build) => ({
    searchSimple: build.query<any, { category?: string; city?: string; rating?: number; experience?: number } | void>({
      query: (params) => ({ url: '/search/masters', method: 'GET', params: params ?? {} }),
    }),
    mastersSearch: build.query<any, MastersQuery | void>({
      query: (params) => ({ url: '/masters', method: 'GET', params: params ?? {} }),
      providesTags: ['Masters'],
    }),
    mastersFilters: build.query<any, void>({
      query: () => ({ url: '/masters/filters', method: 'GET' }),
    }),
    mastersPopular: build.query<any, { limit?: number } | void>({
      query: (params) => ({ url: '/masters/popular', method: 'GET', params: params ?? {} }),
      providesTags: ['Masters'],
    }),
    mastersNew: build.query<any, { limit?: number } | void>({
      query: (params) => ({ url: '/masters/new', method: 'GET', params: params ?? {} }),
      providesTags: ['Masters'],
    }),
    mastersLandingStats: build.query<
      { verifiedMastersCount: number; verifiedOnlineMastersCount: number; completedProjectsCount: number; averageRating: number; support24_7: true },
      void
    >({
      query: () => ({ url: '/masters/landing-stats', method: 'GET' }),
      providesTags: ['Masters'],
    }),
    mastersById: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/masters/${id}`, method: 'GET' }),
      providesTags: (_r, _e, a) => [{ type: 'Master', id: a.id }],
    }),
    mastersMyProfile: build.query<any, void>({
      query: () => ({ url: '/masters/profile/me', method: 'GET' }),
      providesTags: ['Master'],
    }),
    mastersUpdateMyProfile: build.mutation<any, UpdateMasterDto>({
      query: (body) => ({ url: '/masters/profile/me', method: 'PUT', data: body }),
      invalidatesTags: ['Master', 'Masters'],
    }),
    mastersMyTariff: build.query<any, void>({
      query: () => ({ url: '/masters/tariff/me', method: 'GET' }),
      providesTags: ['Master'],
    }),
    mastersMyStats: build.query<any, void>({
      query: () => ({ url: '/masters/stats/me', method: 'GET' }),
    }),
    mastersViewsHistory: build.query<
      { periodStart: string; periodEnd: string; views: number; label: string }[],
      { period: 'week' | 'month'; limit?: number }
    >({
      query: ({ period, limit = 12 }) => ({
        url: '/masters/stats/me/views-history',
        method: 'GET',
        params: { period, limit },
      }),
    }),
    mastersUpdateOnlineStatus: build.mutation<any, { isOnline: boolean }>({
      query: (body) => ({ url: '/masters/online-status/me', method: 'PATCH', data: body }),
      invalidatesTags: ['Master', 'Masters'],
    }),
    mastersUpdateAvailabilityStatus: build.mutation<any, { availabilityStatus: string; maxActiveLeads?: number }>({
      query: (body) => ({ url: '/masters/availability-status/me', method: 'PATCH', data: body }),
      invalidatesTags: ['Master', 'Masters'],
    }),
    mastersGetAvailabilityStatus: build.query<any, void>({
      query: () => ({ url: '/masters/availability-status/me', method: 'GET' }),
      providesTags: ['Master'],
    }),

    mastersGetNotificationSettings: build.query<NotificationSettings, void>({
      query: () => ({ url: '/masters/notifications-settings/me', method: 'GET' }),
      providesTags: ['Master'],
    }),

    mastersUpdateNotificationSettings: build.mutation<NotificationSettings, UpdateNotificationSettingsDto>({
      query: (body) => ({ url: '/masters/notifications-settings/me', method: 'PATCH', data: body }),
      invalidatesTags: ['Master', 'Masters'],
    }),

    mastersGetScheduleSettings: build.query<{ workStartHour: number; workEndHour: number; slotDurationMinutes: number }, void>({
      query: () => ({ url: '/masters/schedule-settings/me', method: 'GET' }),
      providesTags: ['Master'],
    }),

    mastersUpdateScheduleSettings: build.mutation<any, { workStartHour?: number; workEndHour?: number; slotDurationMinutes?: number }>({
      query: (body) => ({ url: '/masters/schedule-settings/me', method: 'PATCH', data: body }),
      invalidatesTags: ['Master', 'Masters'],
    }),
  }),
});

export const {
  useMastersSearchQuery,
  useMastersFiltersQuery,
  useMastersPopularQuery,
  useMastersNewQuery,
  useMastersLandingStatsQuery,
  useMastersByIdQuery,
  useMastersMyProfileQuery,
  useMastersUpdateMyProfileMutation,
  useMastersMyTariffQuery,
  useMastersMyStatsQuery,
  useMastersViewsHistoryQuery,
  useMastersUpdateOnlineStatusMutation,
  useMastersUpdateAvailabilityStatusMutation,
  useMastersGetAvailabilityStatusQuery,
  useMastersGetNotificationSettingsQuery,
  useMastersUpdateNotificationSettingsMutation,
  useMastersGetScheduleSettingsQuery,
  useMastersUpdateScheduleSettingsMutation,
  useSearchSimpleQuery,
} = mastersApi;
