import { Stack, TextField, Chip, Box, Typography, Paper } from '@mui/material';
import { useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { LoadingState, ErrorState } from '@/components/common/States';
import { formatTimeOnly, getLocaleFromLanguage } from '@/utils/date';

interface StreamTabProps {
  streamLimit: number;
  onStreamLimitChange: (limit: number) => void;
  stream: {
    isLoading: boolean;
    isError: boolean;
    error?: any;
    refetch: () => void;
  };
  streamData: any[];
}

export default function StreamTab({
  streamLimit,
  onStreamLimitChange,
  stream,
  streamData,
}: StreamTabProps) {
  const { i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} alignItems="center">
        <TextField
          size="small"
          label="Limit"
          type="number"
          value={streamLimit}
          onChange={(e) => onStreamLimitChange(Number(e.target.value || 50))}
          sx={{ 
            maxWidth: 220,
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
              '&.Mui-focused fieldset': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            },
          }}
        />
        <Chip
          label="🔴 Live - Updates every 5 seconds"
          sx={{
            bgcolor: isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.1)',
            color: '#DC143C',
            fontWeight: 600,
            animation: 'pulse 2s infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.6 },
            },
          }}
        />
      </Stack>
      {stream.isLoading ? (
        <LoadingState />
      ) : stream.isError ? (
        <ErrorState error={stream.error} onRetry={stream.refetch} />
      ) : (
        <Box
          sx={{
            p: 3,
            borderRadius: 2,
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
            border: '1px solid',
            borderColor: 'divider',
            maxHeight: '600px',
            overflowY: 'auto',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
            Recent Activity (Last {streamLimit} events)
          </Typography>
          {streamData.length > 0 ? (
            <Stack spacing={1}>
              {streamData.map((log: any, idx: number) => (
                <Paper
                  key={log.id || idx}
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(74, 144, 226, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                      borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.3)',
                    },
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={1.5} alignItems="center" flex={1}>
                      <Chip
                        label={log.action || 'UNKNOWN'}
                        size="small"
                        sx={{
                          bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                          color: isDark ? '#6BB6FF' : '#4A90E2',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                        }}
                      />
                      <Chip
                        label={log.entity || 'UNKNOWN'}
                        size="small"
                        sx={{
                          bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
                          color: isDark ? '#BA68C8' : '#9C27B0',
                          fontWeight: 500,
                          fontSize: '0.75rem',
                        }}
                      />
                      {log.ip && (
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                          {log.ip}
                        </Typography>
                      )}
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {log.createdAt ? formatTimeOnly(log.createdAt, locale) : '—'}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
              No recent activity
            </Typography>
          )}
        </Box>
      )}
    </Stack>
  );
}
