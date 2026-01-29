import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  Grid,
  Stack,
} from '@mui/material';
import { History } from '@mui/icons-material';
import { useRecommendationsRecentlyViewedQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';

interface RecentlyViewedProps {
  limit?: number;
  horizontal?: boolean;
}

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ 
  limit = 6,
  horizontal = false,
}) => {
  const { t } = useTranslation();
  const { data, isLoading } = useRecommendationsRecentlyViewedQuery({ limit });
  
  // Безопасно извлекаем массив мастеров
  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  if (isLoading || masters.length === 0) {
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
              bgcolor: theme.palette.mode === 'dark' ? '#ff8a50' : '#9C27B0',
              color: '#fff',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                : '0 2px 8px rgba(156, 39, 176, 0.3)',
            })}
          >
            <History sx={{ fontSize: 24 }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: { xs: '1.5rem', md: '1.75rem' },
            }}
          >
            {t('home.recentlyViewed')}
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
          {t('home.recentlyViewedSubtitle')}
        </Typography>
      </Box>

      {horizontal ? (
        // Горизонтальная прокрутка
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            overflowX: 'auto',
            pb: 2,
            '&::-webkit-scrollbar': {
              height: 8,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'divider',
              borderRadius: 4,
            },
          }}
        >
          {masters.map((master: any) => (
            <Box
              key={master.id}
              sx={{
                minWidth: 200,
                maxWidth: 200,
                flexShrink: 0,
              }}
            >
              <MasterCard master={master} compact />
            </Box>
          ))}
        </Box>
      ) : (
        // Сетка
        <Grid container spacing={2}>
          {masters.map((master: any) => (
            <Grid item xs={12} sm={6} md={4} key={master.id}>
              <MasterCard master={master} compact />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};
