/**
 * Booking status and filter options.
 */

export const BOOKING_STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;
export type BookingStatus = (typeof BOOKING_STATUS_OPTIONS)[number];
