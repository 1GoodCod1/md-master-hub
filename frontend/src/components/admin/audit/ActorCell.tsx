import { Box, Typography } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';

interface ActorCellProps {
  actorId: string | undefined;
}

export default function ActorCell({ actorId }: ActorCellProps) {
  const actorValue = actorId || '—';
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
      <Typography 
        variant="body2" 
        sx={{ 
          fontFamily: 'monospace',
          fontSize: '0.8rem',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {actorValue}
      </Typography>
    </Box>
  );
}
