import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  Grid,
  Stack,
  Skeleton,
  Card,
  CardContent,
} from '@mui/material';
import { PeopleAlt } from '@mui/icons-material';
import { useRecommendationsSimilarQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';

interface SimilarMastersProps {
  masterId: string;
  limit?: number;
}

export const SimilarMasters: React.FC<SimilarMastersProps> = ({ masterId, limit = 4 }) => {
  const { t } = useTranslation();
  const { data, isLoading } = useRecommendationsSimilarQuery({ masterId, limit });
  
  // Безопасно извлекаем массив мастеров
  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  if (isLoading) {
    return (
      <Box sx={{ py: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('masterDetails.similarMasters')}
        </Typography>
        <Grid container spacing={2}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card>
                <Skeleton variant="rectangular" height={150} />
                <CardContent>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (!masters || masters.length === 0) {
    return null;
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Box sx={{ mb: 4, ml: -1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box
            sx={(theme) => ({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: theme.palette.mode === 'dark' ? '#ff8a50' : '#4CAF50',
              color: '#fff',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                : '0 2px 8px rgba(76, 175, 80, 0.3)',
            })}
          >
            <PeopleAlt sx={{ fontSize: 24 }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: { xs: '1.25rem', md: '1.5rem' },
            }}
          >
            {t('masterDetails.similarMasters')}
          </Typography>
        </Stack>
        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            fontWeight: 400,
            ml: 6,
          }}
        >
          {t('masterDetails.similarMastersSubtitle')}
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {masters.map((master: any) => (
          <Grid item xs={12} sm={6} md={3} key={master.id}>
            <MasterCard master={master} compact />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
