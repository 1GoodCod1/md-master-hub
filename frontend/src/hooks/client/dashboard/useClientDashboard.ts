import { useBookingsMyBookingsQuery } from '@/features/bookings/bookingsApi';
import { useFavoritesCountQuery } from '@/features/favorites/favoritesApi';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { extractItems } from '@/utils/extractItems';

export function useClientDashboard() {
  const bookings = useBookingsMyBookingsQuery();
  const favoritesCount = useFavoritesCountQuery();
  const leads = useLeadsMyListQuery();

  const bookingsList = bookings.data?.data ?? bookings.data ?? [];
  const favoritesCountValue = favoritesCount.data?.data?.count ?? favoritesCount.data?.count ?? 0;
  const leadsList = extractItems(leads.data);

  return {
    bookingsCount: bookingsList.length,
    favoritesCount: favoritesCountValue,
    leadsCount: leadsList.length,
    isLoading: bookings.isLoading || favoritesCount.isLoading || leads.isLoading,
    isError: bookings.isError || favoritesCount.isError || leads.isError,
  };
}
