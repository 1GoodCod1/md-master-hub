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
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
      <Avatar
        src={avatarUrl}
        sx={{
          width: 48,
          height: 48,
          background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
          fontSize: '1rem',
          fontWeight: 600,
          borderRadius: 2,
          border: avatarUrl ? '2px solid' : 'none',
          borderColor: avatarUrl ? 'divider' : 'transparent',
          boxShadow: '0 2px 8px rgba(123, 44, 191, 0.3)',
          flexShrink: 0,
          '& img': {
            objectFit: 'cover',
          },
        }}
      >
        {!avatarUrl && (master.firstName?.[0]?.toUpperCase() || 'M')}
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
          {fullName}
        </Typography>
        {master.user?.email && (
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
            {master.user.email}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
