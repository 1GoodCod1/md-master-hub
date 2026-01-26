import { Stack, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import { LoadingState, ErrorState } from '@/components/common/States';
import { AutoCharts } from '@/components/common/AutoCharts';
import { useTheme } from '@mui/material';

interface StatsTabProps {
  timeframe: 'day' | 'week' | 'month';
  onTimeframeChange: (timeframe: 'day' | 'week' | 'month') => void;
  stats: {
    isLoading: boolean;
    isError: boolean;
    error?: any;
    data?: any;
    refetch: () => void;
  };
}

export default function StatsTab({ timeframe, onTimeframeChange, stats }: StatsTabProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} alignItems="center">
        <FormControl sx={{ minWidth: 220 }} size="small">
          <InputLabel>Timeframe</InputLabel>
          <Select 
            label="Timeframe" 
            value={timeframe} 
            onChange={(e) => onTimeframeChange(e.target.value as 'day' | 'week' | 'month')}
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

      {stats.isLoading ? (
        <LoadingState />
      ) : stats.isError ? (
        <ErrorState error={stats.error} onRetry={stats.refetch} />
      ) : (
        <Stack spacing={3}>
          <AutoCharts title="Audit Statistics" data={stats.data} />
        </Stack>
      )}
    </Stack>
  );
}
