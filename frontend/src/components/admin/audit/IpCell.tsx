import { Box, Typography, useTheme } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

interface IpCellProps {
  ip: string | undefined;
}

export default function IpCell({ ip }: IpCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const ipValue = ip || '—';
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <LocationOnIcon sx={{ fontSize: 16, color: isDark ? '#ff8a50' : '#4A90E2' }} />
      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
        {ipValue}
      </Typography>
    </Box>
  );
}
