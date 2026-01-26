import { Box, Typography, Button, useTheme } from '@mui/material';
import RateReviewIcon from '@mui/icons-material/RateReview';

interface ReviewsEmptyStateProps {
  statusFilter: string;
  onClearFilter: () => void;
}

export default function ReviewsEmptyState({ statusFilter, onClearFilter }: ReviewsEmptyStateProps) {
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
      <RateReviewIcon
        sx={{
          fontSize: 80,
          color: 'text.secondary',
          opacity: 0.3,
          mb: 2,
        }}
      />
      <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
        No Reviews Found
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {statusFilter ? 'Try adjusting your filters to see more results' : 'No reviews have been created yet'}
      </Typography>
      {statusFilter && (
        <Button
          variant="outlined"
          onClick={onClearFilter}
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
