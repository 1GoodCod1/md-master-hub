import { Card, CardContent, Box, Avatar, useTheme } from '@mui/material';

interface AvatarSectionProps {
  avatarUrl: string | null;
  avatarPath: string | undefined;
}

export default function AvatarSection({ avatarUrl, avatarPath }: AvatarSectionProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const hasAvatar = !!avatarUrl;
  const avatarSize = hasAvatar ? 240 : 140;

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.3)'
            : '0 8px 24px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <CardContent
        sx={{
          p: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 320,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            transition: 'all 0.3s ease',
          }}
        >
          <Avatar
            key={avatarPath || 'no-avatar'}
            src={avatarUrl || undefined}
            sx={{
              width: avatarSize,
              height: avatarSize,
              borderRadius: '50%',
              background: avatarUrl
                ? 'transparent'
                : isDark
                ? 'linear-gradient(135deg, rgba(255, 138, 80, 0.2) 0%, rgba(74, 144, 226, 0.2) 100%)'
                : 'linear-gradient(135deg, rgba(74, 144, 226, 0.15) 0%, rgba(93, 173, 226, 0.15) 100%)',
              fontSize: hasAvatar ? '4rem' : '3rem',
              fontWeight: 700,
              border: hasAvatar ? '4px solid' : 'none',
              borderColor: hasAvatar
                ? isDark
                  ? 'rgba(255, 138, 80, 0.3)'
                  : 'rgba(74, 144, 226, 0.3)'
                : 'transparent',
              boxShadow: hasAvatar
                ? isDark
                  ? '0 8px 32px rgba(255, 138, 80, 0.25)'
                  : '0 8px 32px rgba(74, 144, 226, 0.25)'
                : '0 4px 16px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease',
              '& img': {
                objectFit: 'cover',
              },
              '&:hover': hasAvatar
                ? {
                    transform: 'scale(1.05)',
                    boxShadow: isDark
                      ? '0 12px 40px rgba(255, 138, 80, 0.35)'
                      : '0 12px 40px rgba(74, 144, 226, 0.35)',
                  }
                : {},
            }}
          >
            {!avatarUrl && 'C'}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}
