import { api } from '@/services/api';

export const bookingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    bookingsCreate: build.mutation<any, { masterId: string; startTime: string; endTime: string; notes?: string; clientPhone?: string; clientName?: string; leadId?: string }>({
      query: (body) => ({ url: '/bookings', method: 'POST', data: body }),
      invalidatesTags: ['Bookings', 'Leads'],
    }),

    bookingsForMaster: build.query<any, { masterId: string; status?: string }>({
      query: ({ masterId, status }) => ({
        url: `/bookings/master/${masterId}`,
        method: 'GET',
        params: status ? { status } : {},
      }),
      providesTags: ['Bookings'],
    }),

    bookingsCalendar: build.query<any, { masterId: string; status?: string }>({
      query: ({ masterId, status }) => ({
        url: `/bookings/master/${masterId}/calendar`,
        method: 'GET',
        params: status ? { status } : {},
      }),
      providesTags: ['Bookings', 'Leads'],
    }),

    bookingsMyBookings: build.query<any, void>({
      query: () => ({ url: '/bookings/my-bookings', method: 'GET' }),
      providesTags: ['Bookings'],
    }),

    bookingsAvailableSlots: build.query<any, { masterId: string; date: string }>({
      query: ({ masterId, date }) => ({ 
        url: `/bookings/master/${masterId}/available-slots`, 
        method: 'GET', 
        params: { date } 
      }),
    }),

    bookingsUpdateStatus: build.mutation<any, { id: string; status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' }>({
      query: ({ id, status }) => ({ url: `/bookings/${id}/status`, method: 'PATCH', data: { status } }),
      invalidatesTags: ['Bookings'],
    }),
  }),
});

export const {
  useBookingsCreateMutation,
  useBookingsForMasterQuery,
  useBookingsCalendarQuery,
  useBookingsMyBookingsQuery,
  useBookingsAvailableSlotsQuery,
  useBookingsUpdateStatusMutation,
} = bookingsApi;
