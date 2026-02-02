import { Box, Typography } from '@mui/material';
import type { CreatedAtCellProps } from '@/types/admin';
import { formatDateTime } from '@/utils/date';

export type { CreatedAtCellProps };

const DEFAULT_LOCALE = 'ru-RU';

export default function CreatedAtCell({ createdAt, locale = DEFAULT_LOCALE }: CreatedAtCellProps) {
  if (!createdAt) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
        —
      </Typography>
    );
  }

  const { dateStr, timeStr } = formatDateTime(createdAt, locale);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.9rem' }}>
        {dateStr}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
        {timeStr}
      </Typography>
    </Box>
  );
}
