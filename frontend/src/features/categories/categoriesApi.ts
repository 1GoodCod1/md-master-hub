import { api } from '@/services/api';
import type { CreateCategoryDto, UpdateCategoryDto } from '@/types';
import { patchInListResponse, idMatches } from '@/services/cacheUtils';

export const categoriesApi = api.injectEndpoints({
  endpoints: (build) => ({
    categoriesList: build.query<any, { isActive?: boolean } | void>({
      query: (params) => ({ url: '/categories', method: 'GET', params: params ?? {} }),
      providesTags: ['Categories'],
    }),
    categoriesCreate: build.mutation<any, CreateCategoryDto>({
      query: (body) => ({ url: '/categories', method: 'POST', data: body }),
      invalidatesTags: ['Categories'],
    }),
    categoriesById: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}`, method: 'GET' }),
    }),
    categoriesUpdate: build.mutation<any, { id: string; body: UpdateCategoryDto }>({
      query: ({ id, body }) => ({ url: `/categories/${id}`, method: 'PUT', data: body }),
      invalidatesTags: ['Categories'],
    }),
    categoriesDelete: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories'],
    }),
    categoriesMasters: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}/masters`, method: 'GET' }),
    }),
    categoriesToggle: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}/toggle`, method: 'PUT' }),
      invalidatesTags: ['Categories'],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const patcher = (args: any) =>
          dispatch(
            categoriesApi.util.updateQueryData('categoriesList', args, (draft) => {
              patchInListResponse(draft, (it) => idMatches(it, id), (it) => {
                if (typeof (it as any).isActive === 'boolean') (it as any).isActive = !(it as any).isActive;
              });
            }),
          );

        const patches = [patcher(undefined), patcher({ isActive: true }), patcher({ isActive: false })];
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
    }),
    categoriesWithCounts: build.query<any, void>({
      query: () => ({ url: '/categories', method: 'GET', params: { isActive: true } }),
      providesTags: ['Categories'],
    }),
    categoriesStats: build.query<any, void>({
      query: () => ({ url: '/categories/stats/overview', method: 'GET' }),
    }),
  }),
});

export const {
  useCategoriesListQuery,
  useCategoriesCreateMutation,
  useCategoriesByIdQuery,
  useCategoriesUpdateMutation,
  useCategoriesDeleteMutation,
  useCategoriesMastersQuery,
  useCategoriesToggleMutation,
  useCategoriesWithCountsQuery,
  useCategoriesStatsQuery,
} = categoriesApi;
