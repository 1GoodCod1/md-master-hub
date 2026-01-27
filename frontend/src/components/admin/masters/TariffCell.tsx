import { Chip, Box, useTheme } from '@mui/material';
import { Sparkles } from 'lucide-react';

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
  const isLifetimePremium = master?.lifetimePremium === true;
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Chip
        label={tariffUpper}
        size="medium"
        sx={{
          bgcolor: tariffUpper === 'VIP' 
            ? '#DC143C' 
            : tariffUpper === 'PREMIUM'
            ? isLifetimePremium ? '#9C27B0' : '#F39C12'
            : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
          color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
          fontWeight: 600,
          fontSize: '0.85rem',
          borderRadius: 2,
          height: 32,
          boxShadow: tariffUpper === 'VIP' 
            ? '0 2px 8px rgba(220, 20, 60, 0.3)'
            : tariffUpper === 'PREMIUM'
            ? isLifetimePremium ? '0 2px 8px rgba(156, 39, 176, 0.4)' : '0 2px 8px rgba(243, 156, 18, 0.3)'
            : 'none',
        }}
      />
      {isLifetimePremium && (
        <Sparkles size={16} color="#9C27B0" style={{ animation: 'pulse 2s infinite' }} />
      )}
    </Box>
  );
}
