import {
  Paper,
  Stack,
  Box,
  Typography,
  Chip,
  Button,
  Grid,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import PersonIcon from '@mui/icons-material/Person';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import { getStatusColor, getStatusBgColor } from '@/utils/reportUtils';

interface ReportCardProps {
  report: any;
  onOpenDialog: (report: any) => void;
}

export default function ReportCard({ report, onOpenDialog }: ReportCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        borderRadius: 2,
        border: '2px solid',
        borderColor:
          report.status === 'PENDING'
            ? isDark
              ? 'rgba(243, 156, 18, 0.5)'
              : 'rgba(243, 156, 18, 0.4)'
            : 'divider',
        bgcolor: getStatusBgColor(report.status, isDark),
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.4)'
            : '0 8px 24px rgba(0, 0, 0, 0.1)',
          borderColor: isDark ? 'rgba(255, 138, 80, 0.6)' : 'rgba(74, 144, 226, 0.6)',
        },
      }}
      onClick={() => onOpenDialog(report)}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: getStatusColor(report.status),
                boxShadow: `0 3px 10px ${getStatusColor(report.status)}60`,
              }}
            >
              <ReportProblemIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {t('admin.reports.report')} #{report.id.slice(0, 8)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(report.createdAt).toLocaleString('ru-RU', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Typography>
            </Box>
            <Chip
              label={t(`admin.reports.status.${report.status}`)}
              sx={{
                bgcolor: getStatusColor(report.status),
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.85rem',
                height: 32,
                boxShadow: `0 2px 8px ${getStatusColor(report.status)}40`,
              }}
            />
          </Stack>
          {report.status === 'PENDING' && (
            <Button
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDialog(report);
              }}
              sx={{
                bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                color: '#fff',
                fontWeight: 600,
                px: 3,
                boxShadow: isDark
                  ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                  : '0 2px 8px rgba(74, 144, 226, 0.3)',
                '&:hover': {
                  bgcolor: isDark ? '#ff9d6b' : '#357ABD',
                  boxShadow: isDark
                    ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                    : '0 4px 12px rgba(74, 144, 226, 0.4)',
                },
              }}
            >
              {t('admin.reports.review')}
            </Button>
          )}
        </Stack>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {t('admin.reports.client')}
                </Typography>
              </Stack>
              <Stack spacing={0.5}>
                {report.client?.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                    <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {report.client.email}
                    </Typography>
                  </Box>
                )}
                {report.client?.phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                    <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {report.client.phone}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                <WorkIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {t('admin.reports.master')}
                </Typography>
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ fontWeight: 600, ml: 4.5 }}>
                  {report.master?.firstName} {report.master?.lastName}
                </Typography>
                {report.master?.user?.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                    <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {report.master.user.email}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Grid>
        </Grid>

        <Box
          sx={{
            p: 2.5,
            borderRadius: 1.5,
            bgcolor: isDark ? 'rgba(220, 20, 60, 0.08)' : 'rgba(220, 20, 60, 0.08)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(220, 20, 60, 0.2)' : 'rgba(220, 20, 60, 0.2)',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}>
            {t('admin.reports.reason')}
          </Typography>
          <Chip
            label={report.reason}
            sx={{
              bgcolor: isDark ? '#DC143C' : '#E74C3C',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              height: 32,
              px: 2,
            }}
          />
        </Box>

        <Box
          sx={{
            p: 2.5,
            borderRadius: 1.5,
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
            <DescriptionIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {t('admin.reports.description')}
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
            {report.description}
          </Typography>
        </Box>

        {report.evidence && (
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              {t('admin.reports.evidence')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {JSON.parse(report.evidence).join(', ')}
            </Typography>
          </Box>
        )}

        {report.notes && (
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: isDark ? 'rgba(39, 174, 96, 0.08)' : 'rgba(39, 174, 96, 0.08)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(39, 174, 96, 0.2)' : 'rgba(39, 174, 96, 0.2)',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              {t('admin.reports.adminNotes')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {report.notes}
            </Typography>
          </Box>
        )}
      </Stack>
    </Paper>
  );
}
