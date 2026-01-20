import { useState } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, Stack, Chip, MenuItem, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useBookingsForMasterQuery, useBookingsUpdateStatusMutation } from '@/features/bookings/bookingsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import toast from 'react-hot-toast';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

export default function BookingsPage() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<string>('');

  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as any)?.data?.id ?? (myProfile.data as any)?.id ?? null;

  const bookings = useBookingsForMasterQuery(
    { masterId: masterId || '', status: statusFilter || undefined },
    { skip: !masterId }
  );

  const [updateStatus, updateState] = useBookingsUpdateStatusMutation();

  const bookingsList = bookings.data?.data ?? bookings.data ?? [];

  const handleStatusChange = async (bookingId: string, newStatus: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') => {
    try {
      await updateStatus({ id: bookingId, status: newStatus }).unwrap();
      toast.success(t('bookings.statusUpdated'));
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('bookings.updateFailed'));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'info';
      case 'COMPLETED': return 'success';
      case 'CANCELLED': return 'error';
      default: return 'default';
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
            <MenuItem value="PENDING">{t('bookings.status.PENDING')}</MenuItem>
            <MenuItem value="CONFIRMED">{t('bookings.status.CONFIRMED')}</MenuItem>
            <MenuItem value="COMPLETED">{t('bookings.status.COMPLETED')}</MenuItem>
            <MenuItem value="CANCELLED">{t('bookings.status.CANCELLED')}</MenuItem>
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
                          {startTime.toLocaleDateString()} {startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {endTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                        <Chip
                          label={t(`bookings.status.${booking.status}`)}
                          color={getStatusColor(booking.status) as any}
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
