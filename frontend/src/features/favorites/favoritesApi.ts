import { api } from '@/services/api';

export const favoritesApi = api.injectEndpoints({
  endpoints: (build) => ({
    favorites: build.query<any, void>({
      query: () => ({ url: '/favorites', method: 'GET' }),
      providesTags: ['Favorites'],
    }),

    favoritesAdd: build.mutation<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/favorites/${masterId}`, method: 'POST' }),
      invalidatesTags: (_result, _error, { masterId }) => [
        'Favorites',
        { type: 'Favorites', id: masterId },
      ],
    }),

    favoritesRemove: build.mutation<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/favorites/${masterId}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, { masterId }) => [
        'Favorites',
        { type: 'Favorites', id: masterId },
      ],
    }),

    favoritesCheck: build.query<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/favorites/check/${masterId}`, method: 'GET' }),
      providesTags: (_r, _e, a) => [{ type: 'Favorites', id: a.masterId }],
    }),

    favoritesCount: build.query<any, void>({
      query: () => ({ url: '/favorites/count', method: 'GET' }),
      providesTags: ['Favorites'],
    }),
  }),
});

export const {
  useFavoritesQuery,
  useFavoritesAddMutation,
  useFavoritesRemoveMutation,
  useFavoritesCheckQuery,
  useFavoritesCountQuery,
} = favoritesApi;
