import { api } from '@/services/api';

export const pinsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMyPins: build.query<unknown, void>({
      query: () => ({ url: '/masters/pins/me', method: 'GET' }),
      providesTags: ['Pins'],
    }),
    getPinStats: build.query<unknown, void>({
      query: () => ({ url: '/masters/pins/me/stats', method: 'GET' }),
      providesTags: ['Pins'],
    }),
    createPin: build.mutation<unknown, { categoryId?: string; cityId?: string; days: number }>({
      query: (body) => ({ url: '/masters/pins', method: 'POST', data: body }),
      invalidatesTags: ['Pins'],
    }),
    deletePin: build.mutation<unknown, { id: string }>({
      query: ({ id }) => ({ url: `/masters/pins/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Pins'],
    }),
    createPinCheckout: build.mutation<unknown, { categoryId?: string; cityId?: string; days: number }>({
      query: (body) => ({ url: '/payments/create-pin-checkout', method: 'POST', data: body }),
    }),
  }),
});

export const {
  useGetMyPinsQuery,
  useGetPinStatsQuery,
  useCreatePinMutation,
  useDeletePinMutation,
  useCreatePinCheckoutMutation,
} = pinsApi;
