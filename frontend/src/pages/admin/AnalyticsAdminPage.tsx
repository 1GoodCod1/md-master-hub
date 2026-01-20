import { useState } from 'react';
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
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const q = useAdminAnalyticsQuery({ timeframe } as any);

  const analyticsData = q.data?.data || q.data;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Analytics" subtitle="Business and system analytics" />
        <SectionCard
          title="Analytics Overview"
          actions={
            <Stack direction="row" spacing={2} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>Timeframe</InputLabel>
                <Select 
                  label="Timeframe" 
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
                  <MenuItem value="day">📅 Last Day</MenuItem>
                  <MenuItem value="week">📊 Last Week</MenuItem>
                  <MenuItem value="month">📈 Last Month</MenuItem>
                </Select>
              </FormControl>
              <Chip
                label={`Viewing: ${timeframe === 'day' ? 'Last 24 hours' : timeframe === 'week' ? 'Last 7 days' : 'Last 30 days'}`}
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
              <AutoCharts title="Charts" data={analyticsData} />
            </Stack>
          ) : (
            <Box py={4} textAlign="center">
              <Typography color="text.secondary">No data available</Typography>
            </Box>
          )}
        </SectionCard>
      </Box>
    </Fade>
  );
}
