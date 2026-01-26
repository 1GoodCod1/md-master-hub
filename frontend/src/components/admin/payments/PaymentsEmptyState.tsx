import { Box, Typography, Button, useTheme } from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';

interface PaymentsEmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

export default function PaymentsEmptyState({ hasFilters, onClearFilters }: PaymentsEmptyStateProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 3,
      }}
    >
      <PaymentIcon
        sx={{
          fontSize: 80,
          color: 'text.secondary',
          opacity: 0.3,
          mb: 2,
        }}
      />
      <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
        No Payments Found
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {hasFilters
          ? 'Try adjusting your filters to see more results'
          : 'No payments have been processed yet'}
      </Typography>
      {hasFilters && (
        <Button
          variant="outlined"
          onClick={onClearFilters}
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
            },
          }}
        >
          Clear Filters
        </Button>
      )}
    </Box>
  );
}
