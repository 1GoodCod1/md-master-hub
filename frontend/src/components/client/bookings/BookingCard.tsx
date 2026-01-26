import { Card, CardContent, Stack, Box, Typography, Chip, Divider, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import NotesIcon from '@mui/icons-material/Notes';
import { getBookingStatusColor, getBookingStatusBgColor } from '@/utils/statusColors';

interface BookingCardProps {
  booking: any;
}

export default function BookingCard({ booking }: BookingCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const startTime = new Date(booking.startTime);
  const endTime = new Date(booking.endTime);
  const statusColor = getBookingStatusColor(booking.status, isDark);
  const statusBgColor = getBookingStatusBgColor(booking.status, isDark);

  return (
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
                  label={(t(`bookings.status.${booking.status}`, { defaultValue: booking.status }) as string)}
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
  );
}
