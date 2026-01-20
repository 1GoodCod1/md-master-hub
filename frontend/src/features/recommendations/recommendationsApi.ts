import { api } from '@/services/api';

export const recommendationsApi = api.injectEndpoints({
  endpoints: (build) => ({
    recommendationsPersonalized: build.query<any, { limit?: number }>({
      query: ({ limit = 10 }) => ({
        url: '/recommendations/personalized', method: 'GET',params: { limit },
      }),
      providesTags: ['Recommendations'],
    }),

    recommendationsSimilar: build.query<any, { masterId: string; limit?: number }>({
      query: ({ masterId, limit = 5 }) => ({ 
        url: `/recommendations/similar/${masterId}`, method: 'GET', params: { limit } })
      }),

    recommendationsRecentlyViewed: build.query<any, { limit?: number }>({
      query: ({ limit = 10 }) => ({
        url: '/recommendations/recently-viewed', method: 'GET', params: { limit } })
     }),

    recommendationsTrack: build.mutation<any, any>({
      query: (body) => ({
        url: '/recommendations/track', method: 'POST', data: body,
      }),
      invalidatesTags: ['Recommendations'],
    }),
  }),
});

export const {
  useRecommendationsPersonalizedQuery,
  useRecommendationsSimilarQuery,
  useRecommendationsRecentlyViewedQuery,
  useRecommendationsTrackMutation,
} = recommendationsApi;
