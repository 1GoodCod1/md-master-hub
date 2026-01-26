import { Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';

interface ReportsEmptyStateProps {
  statusFilter: string;
}

export default function ReportsEmptyState({ statusFilter }: ReportsEmptyStateProps) {
  const { t } = useTranslation();

  return (
    <Paper
      elevation={2}
      sx={{
        p: 6,
        borderRadius: 2,
        textAlign: 'center',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <ReportProblemIcon
        sx={{
          fontSize: 80,
          color: 'text.secondary',
          opacity: 0.3,
          mb: 2,
        }}
      />
      <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
        {t('admin.reports.noReports')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {statusFilter ? 'Try adjusting your filters' : 'No reports have been submitted yet'}
      </Typography>
    </Paper>
  );
}
