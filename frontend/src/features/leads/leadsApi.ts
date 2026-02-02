import { api } from '@/services/api';
import type { CreateLeadDto, UpdateLeadStatusDto } from '@/types';
import { patchInListResponse, idMatches } from '@/services/cacheUtils';

export const leadsApi = api.injectEndpoints({
  endpoints: (build) => ({
    leadsCreate: build.mutation<any, CreateLeadDto>({
      query: (body) => ({ url: '/leads', method: 'POST', data: body }),
      invalidatesTags: ['Leads'],
    }),

    leadsMyList: build.query<any, { limit?: number; page?: number; status?: string } | void>({
      query: (params) => ({ url: '/leads', method: 'GET', params: params ?? {} }),
      providesTags: ['Leads'],
    }),
    
    leadsById: build.query<any, { id: string }>({
      query: ({ id }) => ({ url: `/leads/${id}`, method: 'GET' }),
      providesTags: (_r, _e, a) => [{ type: 'Leads', id: a.id }],
    }),

    leadsStats: build.query<any, void>({
      query: () => ({ url: '/leads/stats', method: 'GET' }),
      providesTags: ['Leads'],
    }),

    leadsUpdateStatus: build.mutation<any, { id: string; body: UpdateLeadStatusDto }>({
      query: ({ id, body }) => ({ url: `/leads/${id}/status`, method: 'PATCH', data: body }),
      invalidatesTags: ['Leads'],
      async onQueryStarted({ id, body }, { dispatch, queryFulfilled }) {
        const patcher = (args: any) =>
          dispatch(
            leadsApi.util.updateQueryData('leadsMyList', args, (draft) => {
              patchInListResponse(draft, (it) => idMatches(it, id), (it) => {
                (it as any).status = body.status;
              });
            }),
          );

        const patches = [
          patcher(undefined),
          patcher({ status: 'NEW' }),
          patcher({ status: 'IN_PROGRESS' }),
          patcher({ status: 'CLOSED' }),
          patcher({ status: 'SPAM' }),
        ];

        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
    }),

    leadsSubscribeToAvailability: build.mutation<any, { masterId: string }>({
      query: (body) => ({ url: '/leads/subscribe-availability', method: 'POST', data: body }),
    }),

    leadsUnsubscribeFromAvailability: build.mutation<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/leads/unsubscribe-availability/${masterId}`, method: 'POST' }),
    }),

    // Check if client has an active lead to a specific master (args include userId so cache is per-user)
    leadsActiveToMaster: build.query<any, { masterId: string; userId?: string }>({
      query: ({ masterId }) => ({ url: `/leads/active-to-master/${masterId}`, method: 'GET' }),
      providesTags: ['Leads'],
    }),
  }),
});

export const { 
  useLeadsCreateMutation, 
  useLeadsMyListQuery, 
  useLeadsStatsQuery, 
  useLeadsUpdateStatusMutation, 
  useLeadsByIdQuery,
  useLeadsSubscribeToAvailabilityMutation,
  useLeadsUnsubscribeFromAvailabilityMutation,
  useLeadsActiveToMasterQuery,
} = leadsApi;
