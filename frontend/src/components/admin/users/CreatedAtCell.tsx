import { Box, Typography } from '@mui/material';

interface CreatedAtCellProps {
  createdAt: string | null | undefined;
}

export default function CreatedAtCell({ createdAt }: CreatedAtCellProps) {
  if (!createdAt) {
    return <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>—</Typography>;
  }

  const date = new Date(createdAt);
  const formatted = date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeFormatted = date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.9rem' }}>
        {formatted}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
        {timeFormatted}
      </Typography>
    </Box>
  );
}
