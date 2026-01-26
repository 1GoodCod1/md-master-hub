import { Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import PendingIcon from '@mui/icons-material/Pending';
import { useTheme } from '@mui/material';

interface StatusCellProps {
  isVerified: boolean;
  isBanned: boolean;
}

export default function StatusCell({ isVerified, isBanned }: StatusCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Логика статусов:
  // 1. Verified && !Banned → "Active" (зеленый)
  // 2. !Verified && Banned → "Blocked" (красный)
  // 3. !Verified && !Banned → "Pending" (желтый)

  if (isVerified && !isBanned) {
    return (
      <Chip
        icon={<CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} />}
        label="Active"
        size="medium"
        sx={{
          bgcolor: isDark ? '#27AE60' : '#2ECC71',
          color: '#fff',
          fontWeight: 600,
          fontSize: '0.85rem',
          borderRadius: 2,
          px: 1.5,
          py: 0.5,
          height: 32,
          boxShadow: '0 3px 8px rgba(39, 174, 96, 0.35)',
        }}
      />
    );
  }

  if (!isVerified && isBanned) {
    return (
      <Chip
        icon={<BlockIcon sx={{ fontSize: 18, color: '#fff' }} />}
        label="Blocked"
        size="medium"
        sx={{
          bgcolor: isDark ? '#DC143C' : '#E74C3C',
          color: '#fff',
          fontWeight: 600,
          fontSize: '0.85rem',
          borderRadius: 2,
          px: 1.5,
          py: 0.5,
          height: 32,
          boxShadow: '0 3px 8px rgba(220, 20, 60, 0.45)',
        }}
      />
    );
  }

  // !Verified && !Banned → "Pending"
  return (
    <Chip
      icon={<PendingIcon sx={{ fontSize: 18, color: '#fff' }} />}
      label="Pending"
      size="medium"
      sx={{
        bgcolor: isDark ? '#F39C12' : '#F1C40F',
        color: '#fff',
        fontWeight: 600,
        fontSize: '0.85rem',
        borderRadius: 2,
        px: 1.5,
        py: 0.5,
        height: 32,
        boxShadow: '0 3px 8px rgba(243, 156, 18, 0.35)',
      }}
    />
  );
}
