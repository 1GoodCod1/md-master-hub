import { Paper, Typography } from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { useTranslation } from 'react-i18next';

export default function BookingsEmptyState() {
  const { t } = useTranslation();

  return (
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
  );
}
