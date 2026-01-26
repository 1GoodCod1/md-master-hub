import { Box, Typography, Avatar } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import { mediaUrl } from '@/utils/media';

interface MasterCellProps {
  master: any;
}

export default function MasterCell({ master }: MasterCellProps) {
  const avatarPath = master.avatarFile?.path || master.user?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;
  const hasAvatar = Boolean(avatarUrl);
  
  const firstName = master.firstName ?? '';
  const lastName = master.lastName ?? '';
  const fullName = `${firstName} ${lastName}`.trim() || master.fullName || '—';
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
      <Avatar
        src={hasAvatar ? avatarUrl : undefined}
        sx={{
          width: 56,
          height: 56,
          background: hasAvatar ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
          fontSize: '1.2rem',
          fontWeight: 600,
          borderRadius: 2,
          border: hasAvatar ? '2px solid' : 'none',
          borderColor: hasAvatar ? 'divider' : 'transparent',
          boxShadow: '0 2px 8px rgba(123, 44, 191, 0.3)',
          flexShrink: 0,
          '& img': {
            objectFit: 'cover',
          },
        }}
      >
        {!hasAvatar && (firstName[0]?.toUpperCase() || 'M')}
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
        {master.phone && (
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
            {master.phone}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
