import { Box, Typography } from '@mui/material';
import { getInitials } from '@/utils/initials';
import { gradientFromId } from '@/utils/avatarTheme';

export function AvatarPlaceholder({
  id,
  name,
  height = 200,
  variant = 'default', // default | vip | premium
}: {
  id?: string;
  name?: string;
  height?: number;
  variant?: 'default' | 'vip' | 'premium';
}) {
  const initials = getInitials(name);
  const { c1, c2 } = gradientFromId(id);

  const gradient =
    variant === 'vip'
      ? 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)'
      : variant === 'premium'
      ? 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)'
      : `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`;

  return (
    <Box
      sx={{
        height,
        width: '100%',
        background: gradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        userSelect: 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* легкий “блик” */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 45%)',
        }}
      />
      <Typography
        sx={{
          position: 'relative',
          fontSize: Math.max(28, Math.floor(height / 3)),
          fontWeight: 900,
          letterSpacing: 2,
          textShadow: '0 6px 18px rgba(0,0,0,0.25)',
        }}
      >
        {initials}
      </Typography>
    </Box>
  );
}
