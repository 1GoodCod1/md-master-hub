import { Box, Typography, Avatar } from '@mui/material';
import { mediaUrl } from '@/utils/media';

interface MasterCellProps {
  master: any;
}

export default function MasterCell({ master }: MasterCellProps) {
  if (!master) return <Typography variant="body2" color="text.secondary">—</Typography>;

  const avatarPath = master.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;
  const fullName = `${master.firstName || ''} ${master.lastName || ''}`.trim() || '—';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Avatar
        src={avatarUrl}
        sx={{
          width: 40,
          height: 40,
          background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
          fontSize: '0.9rem',
          fontWeight: 600,
          borderRadius: 1.5,
          border: avatarUrl ? '1px solid' : 'none',
          borderColor: avatarUrl ? 'divider' : 'transparent',
          '& img': {
            objectFit: 'cover',
          },
        }}
      >
        {!avatarUrl && (master.firstName?.[0]?.toUpperCase() || 'M')}
      </Avatar>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 500,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {fullName}
      </Typography>
    </Box>
  );
}
