import { Box, Typography, useTheme } from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

interface AmountCellProps {
  amount: number | string | undefined;
  currency: string | undefined;
}

export default function AmountCell({ amount, currency }: AmountCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const amountValue = amount ?? 0;
  const currencyValue = currency || 'MDL';
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <AttachMoneyIcon sx={{ fontSize: 18, color: isDark ? '#27AE60' : '#2ECC71' }} />
      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.95rem' }}>
        {amountValue}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
        {currencyValue}
      </Typography>
    </Box>
  );
}
