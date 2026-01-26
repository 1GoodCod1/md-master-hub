import { Chip } from '@mui/material';
import { getRoleGradient, getRoleColor, formatRole } from '@/utils/userUtils';
import { useTheme } from '@mui/material';

interface RoleCellProps {
  role: string;
}

export default function RoleCell({ role }: RoleCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gradient = getRoleGradient(role, isDark);

  return (
    <Chip
      label={formatRole(role)}
      size="medium"
      sx={{
        background: gradient || getRoleColor(role, isDark),
        color: '#fff',
        fontWeight: 600,
        fontSize: '0.85rem',
        borderRadius: 2,
        px: 1.5,
        py: 0.5,
        height: 32,
        boxShadow: role?.toUpperCase() === 'ADMIN' 
          ? '0 3px 10px rgba(220, 20, 60, 0.4)' 
          : '0 2px 8px rgba(0, 0, 0, 0.15)',
      }}
    />
  );
}
