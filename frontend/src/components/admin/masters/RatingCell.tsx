import { Box, Typography } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';

interface RatingCellProps {
  rating: number | undefined;
  reviewCount: number | undefined;
}

export default function RatingCell({ rating, reviewCount }: RatingCellProps) {
  const ratingValue = rating || 0;
  const reviewCountValue = reviewCount || 0;
  
  if (!ratingValue) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
        No reviews
      </Typography>
    );
  }
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <StarIcon sx={{ fontSize: 20, color: '#FFB800' }} />
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
        {ratingValue.toFixed(1)}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
        ({reviewCountValue})
      </Typography>
    </Box>
  );
}
