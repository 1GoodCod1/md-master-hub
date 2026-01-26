import { Stack, IconButton, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';

interface ActionsCellProps {
  user: any;
  onVerify: (user: any) => void;
  onBan: (user: any) => void;
}

export default function ActionsCell({ user, onVerify, onBan }: ActionsCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={1}>
      <Tooltip title={user.isVerified ? 'Unverify user' : 'Verify user'}>
        <IconButton
          size="medium"
          onClick={(e) => {
            e.stopPropagation();
            onVerify(user);
          }}
          sx={{
            color: user.isVerified ? '#27AE60' : 'text.secondary',
            bgcolor: user.isVerified 
              ? (isDark ? 'rgba(39, 174, 96, 0.15)' : 'rgba(39, 174, 96, 0.1)')
              : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
            border: '1px solid',
            borderColor: user.isVerified 
              ? (isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.2)')
              : 'divider',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: user.isVerified
                ? (isDark ? 'rgba(39, 174, 96, 0.25)' : 'rgba(39, 174, 96, 0.2)')
                : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
              transform: 'translateY(-2px)',
              boxShadow: user.isVerified 
                ? '0 4px 12px rgba(39, 174, 96, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          <CheckCircleIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Tooltip>
      <Tooltip title={user.isBanned ? 'Unban user' : 'Ban user'}>
        <IconButton
          size="medium"
          onClick={(e) => {
            e.stopPropagation();
            onBan(user);
          }}
          sx={{
            color: user.isBanned ? '#DC143C' : 'text.secondary',
            bgcolor: user.isBanned
              ? (isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.1)')
              : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
            border: '1px solid',
            borderColor: user.isBanned
              ? (isDark ? 'rgba(220, 20, 60, 0.3)' : 'rgba(220, 20, 60, 0.2)')
              : 'divider',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: user.isBanned
                ? (isDark ? 'rgba(220, 20, 60, 0.25)' : 'rgba(220, 20, 60, 0.2)')
                : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
              transform: 'translateY(-2px)',
              boxShadow: user.isBanned
                ? '0 4px 12px rgba(220, 20, 60, 0.4)'
                : '0 4px 12px rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          <BlockIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
