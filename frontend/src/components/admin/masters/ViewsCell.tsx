import { Box, Typography, useTheme } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';

interface ViewsCellProps {
  views: number | undefined;
}

export default function ViewsCell({ views }: ViewsCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const viewsValue = views || 0;
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <VisibilityIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
        {viewsValue.toLocaleString()}
      </Typography>
    </Box>
  );
}
