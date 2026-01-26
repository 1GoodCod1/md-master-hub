import { Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';

export default function LeadsEmptyState() {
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
      <MailOutlineOutlinedIcon
        sx={{
          fontSize: 64,
          color: 'text.secondary',
          mb: 2,
          opacity: 0.5,
        }}
      />
      <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
        {t('clientDashboard.noLeads', { defaultValue: 'No leads found' })}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('clientDashboard.noLeadsSubtitle', {
          defaultValue: 'You haven\'t sent any leads yet. Browse masters and send your first lead!',
        })}
      </Typography>
    </Paper>
  );
}
