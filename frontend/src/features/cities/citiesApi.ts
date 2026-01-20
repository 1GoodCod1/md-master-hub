import { api } from '@/services/api';
import type { CreateCityDto, UpdateCityDto } from '@/types';
import { patchInListResponse, idMatches } from '@/services/cacheUtils';

export const citiesApi = api.injectEndpoints({
  endpoints: (build) => ({
    citiesList: build.query<any, { isActive?: boolean } | void>({
      query: (params) => ({ url: '/cities', method: 'GET', params: params ?? {} }),
      providesTags: ['Cities'],
    }),
    citiesCreate: build.mutation<any, CreateCityDto>({
      query: (body) => ({ url: '/cities', method: 'POST', data: body }),
      invalidatesTags: ['Cities'],
    }),
    citiesById: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/cities/${id}`, method: 'GET' }),
    }),
    citiesUpdate: build.mutation<any, { id: string; body: UpdateCityDto }>({
      query: ({ id, body }) => ({ url: `/cities/${id}`, method: 'PUT', data: body }),
      invalidatesTags: ['Cities'],
    }),
    citiesDelete: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/cities/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Cities'],
    }),
    citiesMasters: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/cities/${id}/masters`, method: 'GET' }),
    }),
    citiesToggle: build.mutation<any, { id: string }>({
      query: ({ id }) => ({ url: `/cities/${id}/toggle`, method: 'PUT' }),
      invalidatesTags: ['Cities'],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const patcher = (args: any) =>
          dispatch(
            citiesApi.util.updateQueryData('citiesList', args, (draft) => {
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
    citiesStats: build.query<any, void>({
      query: () => ({ url: '/cities/stats/overview', method: 'GET' }),
    }),
  }),
});

export const {
  useCitiesListQuery,
  useCitiesCreateMutation,
  useCitiesByIdQuery,
  useCitiesUpdateMutation,
  useCitiesDeleteMutation,
  useCitiesMastersQuery,
  useCitiesToggleMutation,
  useCitiesStatsQuery,
} = citiesApi;
