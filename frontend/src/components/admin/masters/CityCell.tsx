import { Chip, useTheme } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

interface CityCellProps {
  city: any;
  cityName?: string;
}

export default function CityCell({ city, cityName }: CityCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const name = city?.name ?? cityName ?? '—';
  
  return (
    <Chip
      icon={<LocationOnIcon sx={{ fontSize: 16 }} />}
      label={name}
      size="medium"
      sx={{
        bgcolor: isDark ? 'rgba(156, 39, 176, 0.15)' : 'rgba(156, 39, 176, 0.1)',
        color: isDark ? '#BA68C8' : '#9C27B0',
        fontWeight: 500,
        fontSize: '0.85rem',
        borderRadius: 2,
      }}
    />
  );
}
