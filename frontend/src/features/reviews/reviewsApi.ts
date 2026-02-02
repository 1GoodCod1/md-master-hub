import { api } from '@/services/api';
import type { CreateReviewDto, UpdateReviewStatusDto } from '@/types';
import { patchInListResponse, idMatches } from '@/services/cacheUtils';

export const reviewsApi = api.injectEndpoints({
  endpoints: (build) => ({
    reviewsCanCreate: build.query<
      { canCreate: boolean; alreadyReviewed?: boolean; noClosedLead?: boolean },
      string
    >({
      query: (masterId) => ({ url: `/reviews/can-create/${masterId}`, method: 'GET' }),
      transformResponse: (response: any) => {
        const data = response?.data ?? response;
        return {
          canCreate: data?.canCreate ?? false,
          alreadyReviewed: data?.alreadyReviewed ?? false,
          noClosedLead: data?.noClosedLead ?? false,
        };
      },
      providesTags: (_r, _e, masterId) => [{ type: 'Reviews', id: `can-create-${masterId}` }],
    }),
    reviewsCreate: build.mutation<any, CreateReviewDto>({
      query: (body) => ({ url: '/reviews', method: 'POST', data: body }),
      invalidatesTags: (_result, _err, arg) => [
        'Reviews',
        'Masters',
        'Master',
        { type: 'Reviews' as const, id: `can-create-${arg.masterId}` },
      ],
    }),
    reviewsForMaster: build.query<any, { masterId: string; status?: 'VISIBLE' | 'PENDING' | 'HIDDEN' | 'REPORTED' }>({
      query: ({ masterId, status }) => ({ url: `/reviews/master/${masterId}`, method: 'GET', params: status ? { status } : {} }),
      providesTags: (_r, _e, a) => [{ type: 'Reviews', id: a.masterId }],
    }),
    reviewsStats: build.query<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/reviews/stats/${masterId}`, method: 'GET' }),
    }),
    reviewsUpdateStatus: build.mutation<any, { id: string; body: UpdateReviewStatusDto }>({
      query: ({ id, body }) => ({ url: `/reviews/${id}/status`, method: 'PUT', data: body }),
      invalidatesTags: ['Reviews'],
      
      async onQueryStarted({ id, body }, { dispatch, queryFulfilled }) {
        const patchMy = dispatch(
          reviewsApi.util.updateQueryData('reviewsMy', undefined, (draft) => {
            patchInListResponse(draft, (it) => idMatches(it, id), (it) => {
              (it as any).status = body.status;
              if (body.moderationReason != null) (it as any).moderationReason = body.moderationReason;
            });
          }),
        );
        const patches: any[] = [patchMy];
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
    }),
    reviewsMy: build.query<any, void>({
      query: () => ({ url: '/reviews/my-reviews', method: 'GET' }),
      providesTags: ['Reviews'],
    }),
  }),
});

export const {
  useReviewsCanCreateQuery,
  useReviewsCreateMutation,
  useReviewsForMasterQuery,
  useReviewsStatsQuery,
  useReviewsUpdateStatusMutation,
  useReviewsMyQuery,
} = reviewsApi;
