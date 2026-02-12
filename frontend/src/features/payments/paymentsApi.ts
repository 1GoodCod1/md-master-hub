import { api } from '@/services/api';
import type { CreatePaymentDto } from '@/types';

export const paymentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    paymentsCreateCheckout: build.mutation<any, CreatePaymentDto>({
      query: (body) => ({ url: '/payments/create-checkout', method: 'POST', data: body }),
      invalidatesTags: ['Payments'],
    }),
    paymentsCreateMiaCheckout: build.mutation<
      { qrUrl: string; qrId: string; orderId: string; paymentId: string },
      CreatePaymentDto
    >({
      query: (body) => ({ url: '/payments/create-mia-checkout', method: 'POST', data: body }),
      invalidatesTags: ['Payments'],
    }),
    paymentsSimulateMiaSandbox: build.mutation<{ ok: boolean; orderId: string }, { paymentId: string }>({
      query: (body) => ({ url: '/payments/mia-sandbox-simulate', method: 'POST', data: body }),
      invalidatesTags: ['Payments', 'Master'],
    }),
    paymentsForMaster: build.query<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/payments/master/${masterId}`, method: 'GET' }),
      providesTags: (_r,_e,a)=>[{type:'Payments', id:a.masterId}],
    }),
    paymentsStats: build.query<any, { masterId: string }>({
      query: ({ masterId }) => ({ url: `/payments/stats/${masterId}`, method: 'GET' }),
    }),
    paymentsMy: build.query<any, void>({
      query: () => ({ url: '/payments/my-payments', method: 'GET' }),
      providesTags: ['Payments'],
    }),
    paymentsConfirmPendingUpgrade: build.mutation<any, void>({
      query: () => ({ url: '/payments/confirm-pending-upgrade', method: 'POST' }),
      invalidatesTags: ['Payments', 'Master'],
    }),
    paymentsCancelPendingUpgrade: build.mutation<any, void>({
      query: () => ({ url: '/payments/cancel-pending-upgrade', method: 'POST' }),
      invalidatesTags: ['Payments', 'Master'],
    }),
    paymentsCancelTariffAtPeriodEnd: build.mutation<
      { message?: string; tariffExpiresAt?: string } | any,
      void
    >({
      query: () => ({ url: '/payments/cancel-tariff-at-period-end', method: 'POST' }),
      invalidatesTags: ['Payments', 'Master'],
    }),
    paymentsCreatePremiumLeadCheckout: build.mutation<any, { masterId: string; amount: number }>({
      query: (body) => ({ url: '/payments/create-premium-lead-checkout', method: 'POST', data: body }),
      invalidatesTags: ['Payments'],
    }),
    paymentsCheckPremiumLeadPayment: build.query<any, { sessionId: string }>({
      query: ({ sessionId }) => ({ url: `/payments/check-premium-lead-payment/${sessionId}`, method: 'GET' }),
    }),
    paymentsExtraPhotosCheckout: build.mutation<any, { masterId: string; package: number }>({
      query: (body) => ({ url: '/payments/extra-photos-checkout', method: 'POST', data: body }),
      invalidatesTags: ['Payments', 'Master'],
    }),
    paymentsPinCheckout: build.mutation<any, { categoryId?: string; cityId?: string; days: number }>({
      query: (body) => ({ url: '/payments/pin-checkout', method: 'POST', data: body }),
      invalidatesTags: ['Payments', 'Pins'],
    }),
  }),
});

export const {
  usePaymentsCreateCheckoutMutation,
  usePaymentsCreateMiaCheckoutMutation,
  usePaymentsSimulateMiaSandboxMutation,
  usePaymentsForMasterQuery,
  usePaymentsStatsQuery,
  usePaymentsMyQuery,
  usePaymentsConfirmPendingUpgradeMutation,
  usePaymentsCancelPendingUpgradeMutation,
  usePaymentsCancelTariffAtPeriodEndMutation,
  usePaymentsCreatePremiumLeadCheckoutMutation,
  usePaymentsCheckPremiumLeadPaymentQuery,
  usePaymentsExtraPhotosCheckoutMutation,
  usePaymentsPinCheckoutMutation,
} = paymentsApi;
