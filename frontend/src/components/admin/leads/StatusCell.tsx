import { Stack, Chip, useTheme } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import { StatusChip } from '@/components/ui/StatusChip';

interface StatusCellProps {
  status: string;
  isPremium: boolean;
}

export default function StatusCell({ status, isPremium }: StatusCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="column" spacing={0.5} alignItems="center">
      <StatusChip kind="lead" value={String(status ?? '')} />
      {isPremium && (
        <Chip
          icon={<StarIcon sx={{ fontSize: 14, color: '#FFB800' }} />}
          label="Premium"
          size="small"
          sx={{
            bgcolor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.15)',
            color: '#FFB800',
            fontWeight: 600,
            fontSize: '0.7rem',
            height: 20,
            borderRadius: 1,
          }}
        />
      )}
    </Stack>
  );
}
