import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  Grid,
  Stack,
  Skeleton,
  Chip,
  Card,
  CardContent,
} from '@mui/material';
import { TrendingUp, Star } from '@mui/icons-material';
import { useRecommendationsPersonalizedQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';

interface RecommendedMastersProps {
  limit?: number;
  title?: string;
  showReasons?: boolean;
}

export const RecommendedMasters: React.FC<RecommendedMastersProps> = ({
  limit = 6,
  title,
  showReasons = true,
}) => {
  const { t } = useTranslation();
  const { data, isLoading } = useRecommendationsPersonalizedQuery({ limit });
  const sectionTitle = title ?? t('home.recommendedForYou');
  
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
      <Box sx={{ py: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
          {sectionTitle}
        </Typography>
        <Grid container spacing={3}>
          {Array.from({ length: limit }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card>
                <Skeleton variant="rectangular" height={200} />
                <CardContent>
                  <Skeleton variant="text" width="80%" />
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
    <Box>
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
              bgcolor: theme.palette.mode === 'dark' ? '#ff8a50' : '#4A90E2',
              color: '#fff',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                : '0 2px 8px rgba(74, 144, 226, 0.3)',
            })}
          >
            <TrendingUp sx={{ fontSize: 24 }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: { xs: '1.5rem', md: '1.75rem' },
            }}
          >
            {sectionTitle}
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
          {t('home.recommendedSubtitle')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {masters.map((master: any) => (
          <Grid item xs={12} sm={6} md={4} key={master.id}>
            <Box sx={{ position: 'relative' }}>
              <MasterCard master={master} compact />
              
              {/* Показываем причины рекомендации */}
              {showReasons && master.reasons && master.reasons.length > 0 && (
                <Stack
                  direction="row"
                  spacing={0.5}
                  flexWrap="wrap"
                  gap={0.5}
                  sx={{
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
                    right: 12,
                    zIndex: 10,
                  }}
                >
                  {master.reasons.slice(0, 2).map((reason: string, idx: number) => {
                  const reasonKey = String(reason);
                  const reasonLabel = /^[a-z_]+$/.test(reasonKey)
                    ? t(`home.recommendationReasons.${reasonKey}`)
                    : reasonKey;
                  return (
                    <Chip
                      key={idx}
                      label={reasonLabel}
                      size="small"
                      icon={<Star sx={{ fontSize: 14 }} />}
                      sx={{
                        height: 24,
                        fontSize: '0.7rem',
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        backdropFilter: 'blur(4px)',
                        '& .MuiChip-icon': {
                          color: 'inherit',
                        },
                      }}
                    />
                  );
                  })}
                </Stack>
              )}
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
