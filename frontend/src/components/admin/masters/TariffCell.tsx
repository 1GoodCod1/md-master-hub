import { Chip, useTheme } from '@mui/material';

interface TariffCellProps {
  master: any;
}

export default function TariffCell({ master }: TariffCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const tariff = master?.tariffType || 
                 master?.tariff || 
                 master?.plan || 
                 'BASIC';
  
  const tariffUpper = String(tariff).toUpperCase();
  
  return (
    <Chip
      label={tariffUpper}
      size="medium"
      sx={{
        bgcolor: tariffUpper === 'VIP' 
          ? '#DC143C' 
          : tariffUpper === 'PREMIUM'
          ? '#F39C12'
          : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
        color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
        fontWeight: 600,
        fontSize: '0.85rem',
        borderRadius: 2,
        height: 32,
        boxShadow: tariffUpper === 'VIP' 
          ? '0 2px 8px rgba(220, 20, 60, 0.3)'
          : tariffUpper === 'PREMIUM'
          ? '0 2px 8px rgba(243, 156, 18, 0.3)'
          : 'none',
      }}
    />
  );
}
