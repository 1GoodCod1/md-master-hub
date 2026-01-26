import { Chip, useTheme } from '@mui/material';

interface EntityCellProps {
  entity: string | undefined;
}

export default function EntityCell({ entity }: EntityCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const entityValue = entity || '—';
  
  return (
    <Chip
      label={entityValue}
      size="small"
      sx={{
        bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
        color: isDark ? '#BA68C8' : '#9C27B0',
        fontWeight: 500,
        fontSize: '0.8rem',
      }}
    />
  );
}
