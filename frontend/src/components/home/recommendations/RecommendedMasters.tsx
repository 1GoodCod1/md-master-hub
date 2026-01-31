import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Grid, Stack, useTheme } from '@mui/material';
import { TrendingUp } from '@mui/icons-material';
import { useRecommendationsPersonalizedQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';
import { CardsSkeleton } from '@/components/common/Skeletons';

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
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading } = useRecommendationsPersonalizedQuery({ limit });
  const sectionTitle = title ?? t('home.recommendedForYou');

  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  const defaultIconBg = isDark ? '#ff8a50' : '#4A90E2';
  const iconShadow = isDark ? '0 2px 8px rgba(255, 138, 80, 0.3)' : '0 2px 8px rgba(74, 144, 226, 0.3)';

  return (
    <Box sx={{ mb: { xs: 6, md: 10 } }}>
      <Box sx={{ mb: 4, ml: -1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: defaultIconBg,
              color: '#fff',
              boxShadow: iconShadow,
            }}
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

      {isLoading ? (
        <CardsSkeleton count={4} />
      ) : !masters?.length ? null : (
        <Grid container spacing={3}>
          {masters.slice(0, 4).map((m: any) => (
            <Grid key={m.id} item xs={12} sm={6} md={3}>
              <MasterCard
                master={{
                  ...m,
                  displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('common.masterCard.masterNameFallback'),
                }}
                compact
                reasons={showReasons ? m.reasons : undefined}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};
