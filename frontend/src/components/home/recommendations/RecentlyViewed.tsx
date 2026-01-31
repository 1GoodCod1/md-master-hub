import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Stack, useTheme, Paper, Skeleton } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useRecommendationsRecentlyViewedQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';

const CARD_MIN_WIDTH = 280;
const CARD_GAP = 8;

interface RecentlyViewedProps {
  limit?: number;
}

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ limit = 8 }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading } = useRecommendationsRecentlyViewedQuery({ limit });

  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  const sectionBg = isDark ? 'transparent' : '#F8F9FA';
  const placeholderBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  return (
    <Box
      sx={{
        mb: { xs: 3, md: 4 },
        bgcolor: sectionBg,
        borderRadius: 2,
        p: { xs: 1.5, sm: 2 },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 32,
            borderRadius: '50%',
            bgcolor: isDark ? 'rgba(123, 97, 255, 0.2)' : 'rgba(123, 97, 255, 0.12)',
            color: '#7B61FF',
          }}
        >
          <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.125rem' }}>
          {t('home.recentlyViewed')}
        </Typography>
      </Stack>

      {isLoading ? (
        <Box sx={{ display: 'flex', gap: CARD_GAP, overflowX: 'auto', pb: 1, mx: -1, px: 1 }}>
          {[1, 2, 3, 4].map((i) => (
            <Paper key={i} variant="outlined" sx={{ flexShrink: 0, width: CARD_MIN_WIDTH, p: 2, borderRadius: 2 }}>
              <Skeleton variant="circular" width={56} height={56} sx={{ mb: 1.5 }} />
              <Skeleton variant="text" height={22} width="70%" />
              <Skeleton variant="text" height={18} width="50%" sx={{ mt: 0.5 }} />
              <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Skeleton key={s} variant="rounded" width={14} height={14} />
                ))}
              </Box>
            </Paper>
          ))}
        </Box>
      ) : masters.length === 0 ? (
        <Box sx={{ borderRadius: 1.5, bgcolor: placeholderBg, minHeight: 120 }} />
      ) : (
        <Box
          sx={{
            display: 'flex',
            gap: CARD_GAP,
            overflowX: 'auto',
            overflowY: 'hidden',
            pb: 1,
            mx: -1,
            px: 1,
            '&::-webkit-scrollbar': { height: 8 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 4,
              bgcolor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
            },
          }}
        >
          {masters.slice(0, limit).map((m: any) => (
            <Box
              key={m.id}
              sx={{
                flexShrink: 0,
                width: CARD_MIN_WIDTH,
                maxWidth: CARD_MIN_WIDTH,
              }}
            >
              <MasterCard
                master={{
                  ...m,
                  displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('common.masterCard.masterNameFallback'),
                }}
                compact
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};
