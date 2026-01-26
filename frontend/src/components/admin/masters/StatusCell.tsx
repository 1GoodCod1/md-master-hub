import { Chip, useTheme } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface StatusCellProps {
  isVerified: boolean | undefined;
}

export default function StatusCell({ isVerified }: StatusCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const verified = Boolean(isVerified);
  
  return (
    <Chip
      icon={verified ? <CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} /> : undefined}
      label={verified ? 'Verified' : 'Pending'}
      size="medium"
      sx={{
        bgcolor: verified 
          ? (isDark ? '#27AE60' : '#2ECC71')
          : (isDark ? '#F39C12' : '#F1C40F'),
        color: '#fff',
        fontWeight: 600,
        fontSize: '0.85rem',
        borderRadius: 2,
        height: 32,
        boxShadow: verified
          ? '0 3px 8px rgba(39, 174, 96, 0.35)'
          : '0 3px 8px rgba(243, 156, 18, 0.35)',
      }}
    />
  );
}
