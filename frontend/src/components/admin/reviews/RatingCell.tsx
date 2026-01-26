import { Box, Typography, Rating } from '@mui/material';

interface RatingCellProps {
  rating: number;
}

export default function RatingCell({ rating }: RatingCellProps) {
  const ratingValue = rating || 0;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Rating value={ratingValue} readOnly size="small" />
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem', ml: 0.5 }}>
        {ratingValue.toFixed(1)}
      </Typography>
    </Box>
  );
}
