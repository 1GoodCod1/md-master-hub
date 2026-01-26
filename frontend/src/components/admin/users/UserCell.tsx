import { Box, Typography, Avatar } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import { mediaUrl } from '@/utils/media';
import { getRoleGradient, getRoleColor } from '@/utils/userUtils';
import { useTheme } from '@mui/material';

interface UserCellProps {
  user: any;
}

export default function UserCell({ user }: UserCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const avatarPath = user.avatarFile?.path || user.masterProfile?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : user.avatarUrl;
  const hasAvatar = Boolean(avatarUrl);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
      <Avatar
        src={hasAvatar ? avatarUrl : undefined}
        sx={{
          width: 56,
          height: 56,
          background: hasAvatar ? 'transparent' : (getRoleGradient(user.role, isDark) || getRoleColor(user.role, isDark)),
          fontSize: '1.2rem',
          fontWeight: 600,
          borderRadius: 2,
          border: hasAvatar ? '2px solid' : 'none',
          borderColor: hasAvatar ? 'divider' : 'transparent',
          boxShadow: user.role?.toUpperCase() === 'ADMIN' 
            ? '0 3px 10px rgba(220, 20, 60, 0.4)' 
            : '0 2px 8px rgba(0, 0, 0, 0.15)',
          flexShrink: 0,
          '& img': {
            objectFit: 'cover',
          },
        }}
      >
        {!hasAvatar && (user.email?.[0]?.toUpperCase() || user.masterProfile?.firstName?.[0]?.toUpperCase() || 'U')}
      </Avatar>
      <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: 600, 
            color: 'text.primary',
            fontSize: '0.95rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            lineHeight: 1.4,
          }}
        >
          {user.masterProfile?.firstName && user.masterProfile?.lastName
            ? `${user.masterProfile.firstName} ${user.masterProfile.lastName}`
            : user.email || '—'}
        </Typography>
        <Typography 
          variant="caption" 
          color="text.secondary"
          sx={{
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: '0.75rem',
            lineHeight: 1.3,
          }}
        >
          {user.email}
        </Typography>
        {user.phone && (
          <Typography 
            variant="caption" 
            color="text.secondary"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '0.75rem',
              lineHeight: 1.3,
            }}
          >
            <PhoneIcon sx={{ fontSize: 12 }} />
            {user.phone}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
