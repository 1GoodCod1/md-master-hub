import { useState } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, Stack, Chip, MenuItem, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useBookingsForMasterQuery, useBookingsUpdateStatusMutation } from '@/features/bookings/bookingsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { BOOKING_STATUS_OPTIONS, type BookingStatus } from '@/types/bookings';
import { formatDateShort, formatTimeOnly, getLocaleFromLanguage } from '@/utils/date';
import { getBookingStatusChipColor } from '@/utils/statusColors';
import toast from 'react-hot-toast';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

export default function BookingsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as any)?.data?.id ?? (myProfile.data as any)?.id ?? null;

  const bookings = useBookingsForMasterQuery(
    { masterId: masterId || '', status: statusFilter || undefined },
    { skip: !masterId }
  );

  const [updateStatus, updateState] = useBookingsUpdateStatusMutation();

  const bookingsList = bookings.data?.data ?? bookings.data ?? [];

  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await updateStatus({ id: bookingId, status: newStatus }).unwrap();
      toast.success(t('bookings.statusUpdated'));
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('bookings.updateFailed'));
    }
  };

  if (myProfile.isLoading) return <CardsSkeleton count={5} />;
  if (myProfile.isError) return <ErrorState error={myProfile.error as any} onRetry={myProfile.refetch} />;
  if (!masterId) return <ErrorState error={{ message: 'Master profile not found' } as any} onRetry={() => {}} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <PageHeader
        title={t('bookings.myBookings')}
        subtitle={t('bookings.manageBookings')}
      />

      <Paper elevation={2} sx={{ p: 3, borderRadius: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            select
            label={t('bookings.filterByStatus')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">{t('common.all')}</MenuItem>
            {BOOKING_STATUS_OPTIONS.map((s) => (
              <MenuItem key={s} value={s}>{t(`bookings.status.${s}`)}</MenuItem>
            ))}
          </TextField>
        </Stack>
      </Paper>

      {bookings.isLoading ? (
        <CardsSkeleton count={5} />
      ) : bookings.isError ? (
        <ErrorState error={bookings.error as any} onRetry={bookings.refetch} />
      ) : bookingsList.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4, borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            {t('bookings.noBookings')}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {bookingsList.map((booking: any) => {
            const startTime = new Date(booking.startTime);
            const endTime = new Date(booking.endTime);

            return (
              <Grid item xs={12} key={booking.id}>
                <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
                  <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <CalendarTodayIcon color="primary" />
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {formatDateShort(startTime, locale)} {formatTimeOnly(startTime, locale)} — {formatTimeOnly(endTime, locale)}
                        </Typography>
                        <Chip
                          label={t(`bookings.status.${booking.status}`)}
                          color={getBookingStatusChipColor(booking.status)}
                          size="small"
                        />
                      </Stack>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        <strong>{t('bookings.client')}:</strong> {booking.clientName || booking.clientPhone}
                      </Typography>

                      {booking.notes && (
                        <Typography variant="body2" color="text.secondary">
                          <strong>{t('bookings.notes')}:</strong> {booking.notes}
                        </Typography>
                      )}
                    </Box>

                    {booking.status === 'PENDING' && (
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleStatusChange(booking.id, 'CONFIRMED')}
                          disabled={updateState.isLoading}
                        >
                          {t('bookings.confirm')}
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<CancelIcon />}
                          onClick={() => handleStatusChange(booking.id, 'CANCELLED')}
                          disabled={updateState.isLoading}
                        >
                          {t('bookings.cancel')}
                        </Button>
                      </Stack>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        onClick={() => handleStatusChange(booking.id, 'COMPLETED')}
                        disabled={updateState.isLoading}
                      >
                        {t('bookings.markCompleted')}
                      </Button>
                    )}
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}
