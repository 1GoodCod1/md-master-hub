import { Container, Grid, Paper, Typography, Box, Stack, Chip, Card, CardContent, Divider, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useBookingsMyBookingsQuery } from '@/features/bookings/bookingsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import NotesIcon from '@mui/icons-material/Notes';

const getStatusColor = (status: string, isDark: boolean) => {
  switch (status) {
    case 'PENDING':
      return isDark ? '#ffb74d' : '#FFA726';
    case 'CONFIRMED':
      return isDark ? '#64b5f6' : '#42A5F5';
    case 'COMPLETED':
      return isDark ? '#81c784' : '#66BB6A';
    case 'CANCELLED':
      return isDark ? '#e57373' : '#EF5350';
    default:
      return isDark ? '#757575' : '#9E9E9E';
  }
};

const getStatusBgColor = (status: string, isDark: boolean) => {
  switch (status) {
    case 'PENDING':
      return isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)';
    case 'CONFIRMED':
      return isDark ? 'rgba(100, 181, 246, 0.15)' : 'rgba(66, 165, 245, 0.1)';
    case 'COMPLETED':
      return isDark ? 'rgba(129, 199, 132, 0.15)' : 'rgba(102, 187, 106, 0.1)';
    case 'CANCELLED':
      return isDark ? 'rgba(229, 115, 115, 0.15)' : 'rgba(239, 83, 80, 0.1)';
    default:
      return isDark ? 'rgba(117, 117, 117, 0.1)' : 'rgba(158, 158, 158, 0.1)';
  }
};

export default function ClientBookingsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const bookings = useBookingsMyBookingsQuery();

  const bookingsList = bookings.data?.data ?? bookings.data ?? [];

  if (bookings.isLoading) return <CardsSkeleton count={5} />;
  if (bookings.isError) return <ErrorState error={bookings.error as any} onRetry={bookings.refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.myBookings')}
        subtitle={t('clientDashboard.bookingsSubtitle', { defaultValue: 'View and manage your appointments' })}
      />

      {bookingsList.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            borderRadius: 3,
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <CalendarTodayIcon
            sx={{
              fontSize: 64,
              color: 'text.secondary',
              mb: 2,
              opacity: 0.5,
            }}
          />
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            {t('clientDashboard.noBookings', { defaultValue: 'No bookings found' })}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('clientDashboard.noBookingsSubtitle', {
              defaultValue: 'You don\'t have any appointments yet. Book a master to get started!',
            })}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {bookingsList.map((booking: any) => {
            const startTime = new Date(booking.startTime);
            const endTime = new Date(booking.endTime);
            const statusColor = getStatusColor(booking.status, isDark);
            const statusBgColor = getStatusBgColor(booking.status, isDark);

            return (
              <Grid item xs={12} key={booking.id}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: isDark
                        ? '0 8px 24px rgba(0, 0, 0, 0.4)'
                        : '0 8px 24px rgba(0, 0, 0, 0.12)',
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2}>
                      <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
                        <Box sx={{ flex: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                            <CalendarTodayIcon
                              sx={{
                                fontSize: 20,
                                color: isDark ? '#ff8a50' : '#4A90E2',
                              }}
                            />
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {startTime.toLocaleDateString()} {startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {endTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                            <Chip
                              label={t(`bookings.status.${booking.status}`, booking.status)}
                              size="small"
                              sx={{
                                bgcolor: statusBgColor,
                                color: statusColor,
                                fontWeight: 600,
                                border: '1px solid',
                                borderColor: statusColor,
                                '& .MuiChip-label': {
                                  px: 1.5,
                                },
                              }}
                            />
                          </Stack>
                        </Box>
                      </Stack>

                      <Divider sx={{ borderColor: 'divider' }} />

                      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ gap: 2 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PersonIcon
                            sx={{
                              fontSize: 18,
                              color: 'text.secondary',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            <strong>{t('clientDashboard.master', { defaultValue: 'Master' })}:</strong>{' '}
                            {booking.master?.firstName} {booking.master?.lastName || '—'}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="center">
                          <AccessTimeIcon
                            sx={{
                              fontSize: 18,
                              color: 'text.secondary',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {endTime.getTime() - startTime.getTime() > 0
                              ? `${Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60))} ${t('bookings.minutes', { defaultValue: 'minutes' })}`
                              : '—'}
                          </Typography>
                        </Stack>
                      </Stack>

                      {booking.notes && (
                        <>
                          <Divider sx={{ borderColor: 'divider' }} />
                          <Stack direction="row" spacing={1} alignItems="flex-start">
                            <NotesIcon
                              sx={{
                                fontSize: 18,
                                color: 'text.secondary',
                                mt: 0.5,
                              }}
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                              <strong>{t('bookings.notes', { defaultValue: 'Notes' })}:</strong> {booking.notes}
                            </Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}
