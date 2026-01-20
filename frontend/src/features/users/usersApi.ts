import { api } from '@/services/api';
import type { UpdateUserDto } from '@/types';

export const usersApi = api.injectEndpoints({
  endpoints: (build) => ({
    usersById: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}`, method: 'GET' }),
    }),
    usersUpdate: build.mutation<any, { id: string; body: UpdateUserDto }>({
      query: ({ id, body }) => ({ url: `/users/${id}`, method: 'PUT', data: body }),
      invalidatesTags: ['Users'],
    }),
    usersDelete: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),
    usersToggleBan: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}/ban`, method: 'PUT' }),
      invalidatesTags: ['Users', 'Admin'],
    }),
    usersToggleVerify: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}/verify`, method: 'PUT' }),
      invalidatesTags: ['Users', 'Admin'],
    }),
    usersStats: build.query<any, void>({
      query: () => ({ url: '/users/stats/overview', method: 'GET' }),
    }),
    usersSetAvatar: build.mutation<any, { fileId?: string }>({
      query: ({ fileId }) => ({ url: '/users/me/avatar', method: 'PUT', data: { fileId: fileId || '' } }),
      invalidatesTags: ['Me', 'Users', 'Files'],
    }),
  }),
});

export const {
  useUsersByIdQuery,
  useUsersUpdateMutation,
  useUsersDeleteMutation,
  useUsersToggleBanMutation,
  useUsersToggleVerifyMutation,
  useUsersStatsQuery,
  useUsersSetAvatarMutation,
} = usersApi;
