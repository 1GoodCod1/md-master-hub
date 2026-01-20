import React from 'react';
import { Box, Grid, Paper, Skeleton } from '@mui/material';

export const CardsSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} item xs={12} sm={6} md={4} lg={3}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
            <Skeleton variant="text" height={28} width="70%" />
            <Skeleton variant="text" height={20} width="40%" />
            <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2, mt: 1 }} />
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Skeleton variant="rounded" width={72} height={26} />
              <Skeleton variant="rounded" width={72} height={26} />
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export const DetailSkeleton: React.FC = () => {
  return (
    <Box
      sx={{
        animation: 'fadeIn 0.2s ease-in',
        '@keyframes fadeIn': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      }}
    >
      <Skeleton variant="text" height={44} width="50%" />
      <Skeleton variant="text" height={24} width="30%" sx={{ mt: 1 }} />
      <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 3, mt: 2 }} />
      <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 3, mt: 2 }} />
      <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 3, mt: 2 }} />
    </Box>
  );
};
