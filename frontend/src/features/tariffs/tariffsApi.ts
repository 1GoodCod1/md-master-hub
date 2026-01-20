import { api } from '@/services/api';

export interface Tariff {
  id: string;
  name: string;
  type: 'BASIC' | 'VIP' | 'PREMIUM';
  price: string;
  amount: number;
  days: number;
  stripePriceId?: string;
  description?: string;
  features: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTariffDto {
  name: string;
  type: 'BASIC' | 'VIP' | 'PREMIUM';
  price: string;
  amount: number;
  days?: number;
  stripePriceId?: string;
  description?: string;
  features: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateTariffDto extends Partial<CreateTariffDto> {}

export const tariffsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTariffs: build.query<Tariff[], { isActive?: boolean } | void>({
      query: (params) => ({ 
        url: '/tariffs', 
        method: 'GET', 
        params: params ?? {} 
      }),
      providesTags: ['Tariffs'],
    }),
    getActiveTariffs: build.query<Tariff[], void>({
      query: () => ({ url: '/tariffs/active', method: 'GET' }),
      providesTags: ['Tariffs'],
    }),
    getTariff: build.query<Tariff, string>({
      query: (id) => ({ url: `/tariffs/${id}`, method: 'GET' }),
      providesTags: (_result, _error, id) => [{ type: 'Tariffs', id }],
    }),
    createTariff: build.mutation<Tariff, CreateTariffDto>({
      query: (data) => ({ url: '/tariffs', method: 'POST', data }),
      invalidatesTags: ['Tariffs'],
    }),
    updateTariff: build.mutation<Tariff, { id: string; data: UpdateTariffDto }>({
      query: ({ id, data }) => ({ url: `/tariffs/${id}`, method: 'PUT', data }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Tariffs', id }, 'Tariffs'],
    }),
    deleteTariff: build.mutation<void, string>({
      query: (id) => ({ url: `/tariffs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Tariffs'],
    }),
  }),
});

export const {
  useGetTariffsQuery,
  useGetActiveTariffsQuery,
  useGetTariffQuery,
  useCreateTariffMutation,
  useUpdateTariffMutation,
  useDeleteTariffMutation,
} = tariffsApi;
