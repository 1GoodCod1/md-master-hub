import { Container, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { useClientBookings } from '@/hooks/client/bookings/useClientBookings';
import BookingsEmptyState from '@/components/client/bookings/BookingsEmptyState';
import BookingCard from '@/components/client/bookings/BookingCard';

export default function ClientBookingsPage() {
  const { t } = useTranslation();
  const { bookingsList, isLoading, isError, error, refetch } = useClientBookings();

  if (isLoading) return <CardsSkeleton count={5} />;
  if (isError) return <ErrorState error={error as any} onRetry={refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.myBookings')}
        subtitle={t('clientDashboard.bookingsSubtitle', { defaultValue: 'View and manage your appointments' })}
      />

      {bookingsList.length === 0 ? (
        <BookingsEmptyState />
      ) : (
        <Grid container spacing={3}>
          {bookingsList.map((booking: any) => (
            <Grid item xs={12} key={booking.id}>
              <BookingCard booking={booking} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
