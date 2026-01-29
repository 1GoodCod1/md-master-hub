import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  useTheme,
  Fade,
  Chip,
  Typography,
} from '@mui/material';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useAdminAnalyticsQuery } from '@/features/admin/adminApi';
import { MetricCards } from '@/components/ui/MetricCards';
import { AutoCharts } from '@/components/common/AutoCharts';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';

export default function AnalyticsAdminPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const q = useAdminAnalyticsQuery({ timeframe } as any);

  const analyticsData = q.data?.data || q.data;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title={t('admin.analytics.title')} subtitle={t('admin.analytics.subtitle')} />
        <SectionCard
          title={t('admin.analytics.overview')}
          actions={
            <Stack direction="row" spacing={2} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>{t('admin.analytics.timeframe')}</InputLabel>
                <Select 
                  label={t('admin.analytics.timeframe')} 
                  value={timeframe} 
                  onChange={(e) => setTimeframe(e.target.value as any)}
                  sx={{
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <MenuItem value="day">📅 {t('admin.analytics.lastDay')}</MenuItem>
                  <MenuItem value="week">📊 {t('admin.analytics.lastWeek')}</MenuItem>
                  <MenuItem value="month">📈 {t('admin.analytics.lastMonth')}</MenuItem>
                </Select>
              </FormControl>
              <Chip
                label={timeframe === 'day' ? t('admin.analytics.viewingLast24h') : timeframe === 'week' ? t('admin.analytics.viewingLast7d') : t('admin.analytics.viewingLast30d')}
                sx={{
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                  color: isDark ? '#6BB6FF' : '#4A90E2',
                  fontWeight: 600,
                }}
              />
            </Stack>
          }
        >
          {q.isLoading ? (
            <LoadingState />
          ) : q.isError ? (
            <ErrorState error={q.error as any} onRetry={() => q.refetch()} />
          ) : analyticsData ? (
            <Stack spacing={3}>
              <MetricCards data={analyticsData} />
              <AutoCharts title={t('admin.analytics.charts')} data={analyticsData} />
            </Stack>
          ) : (
            <Box py={4} textAlign="center">
              <Typography color="text.secondary">{t('admin.analytics.noDataAvailable')}</Typography>
            </Box>
          )}
        </SectionCard>
      </Box>
    </Fade>
  );
}
