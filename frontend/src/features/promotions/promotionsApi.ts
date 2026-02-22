import { api } from '@/services/api';
import type {
  ApiEnvelope,
  CreatePromotionRequest,
  DeletePromotionResponse,
  PromotionDto,
  UpdatePromotionRequest,
} from '@/types';

function unwrapArray<T>(raw: ApiEnvelope<T[]> | T[]): T[] {
    if (raw && typeof raw === 'object' && 'data' in (raw as object)) {
        const envelope = raw as { data?: T[] };
        return Array.isArray(envelope.data) ? envelope.data : [];
    }
    return Array.isArray(raw) ? raw : [];
}

export const promotionsApi = api.injectEndpoints({
    endpoints: (build) => ({
        promotionsActive: build.query<PromotionDto[], { limit?: number } | void>({
            query: (params) => ({ url: '/promotions/active', method: 'GET', params: params ?? {} }),
            transformResponse: (raw: ApiEnvelope<PromotionDto[]> | PromotionDto[]) => unwrapArray(raw),
            providesTags: ['Promotions'],
        }),
        promotionsMy: build.query<PromotionDto[], void>({
            query: () => ({ url: '/promotions/my', method: 'GET' }),
            transformResponse: (raw: ApiEnvelope<PromotionDto[]> | PromotionDto[]) => unwrapArray(raw),
            providesTags: ['Promotions'],
        }),
        promotionsCreate: build.mutation<PromotionDto, CreatePromotionRequest>({
            query: (body) => ({ url: '/promotions', method: 'POST', data: body }),
            invalidatesTags: ['Promotions'],
        }),
        promotionsUpdate: build.mutation<PromotionDto, { id: string; body: UpdatePromotionRequest }>({
            query: ({ id, body }) => ({ url: `/promotions/${id}`, method: 'PUT', data: body }),
            invalidatesTags: ['Promotions'],
        }),
        promotionsDelete: build.mutation<DeletePromotionResponse, string>({
            query: (id) => ({ url: `/promotions/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Promotions'],
        }),
        promotionForMaster: build.query<PromotionDto | null, { masterId: string }>({
            query: ({ masterId }) => ({ url: `/promotions/master/${masterId}`, method: 'GET' }),
        }),
    }),
});

export const {
    usePromotionsActiveQuery,
    usePromotionsMyQuery,
    usePromotionsCreateMutation,
    usePromotionsUpdateMutation,
    usePromotionsDeleteMutation,
    usePromotionForMasterQuery,
} = promotionsApi;
