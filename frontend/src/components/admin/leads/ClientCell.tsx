import { Box, Typography, Avatar } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';

interface ClientCellProps {
  lead: any;
}

export default function ClientCell({ lead }: ClientCellProps) {
  const name = lead.clientName || lead.name || '—';
  const phone = lead.clientPhone || lead.phone || '';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
      <Avatar
        sx={{
          width: 48,
          height: 48,
          background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
          fontSize: '1rem',
          fontWeight: 600,
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(74, 144, 226, 0.3)',
          flexShrink: 0,
        }}
      >
        {name[0]?.toUpperCase() || 'C'}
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
          {name}
        </Typography>
        {phone && (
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
            {phone}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
