import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, useTheme, Skeleton, Tooltip } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useNavigate } from 'react-router-dom';
import { useRecommendationsRecentlyViewedQuery } from '@/features/recommendations/recommendationsApi';
import { AvatarPlaceholder } from '@/components/ui/AvatarPlaceholder';
import { LazyImage } from '@/components/ui/LazyImage';
import { mediaUrl } from '@/utils/media';

const AVATAR_SIZE = 40;
const AVATAR_GAP = 8;

interface RecentlyViewedProps {
  limit?: number;
}

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ limit = 8 }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading } = useRecommendationsRecentlyViewedQuery({ limit });

  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  if (!isLoading && masters.length === 0) return null;

  const slugOrId = (m: any) => m?.slug || m?.id;
  const displayName = (m: any) =>
    `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('common.masterCard.masterNameFallback');
  const tooltipText = (m: any) =>
    [displayName(m), m?.category?.name].filter(Boolean).join(' · ') || displayName(m);

  return (
    <Box
      sx={{
        mb: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      {/* Заголовок секции - центрированный */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <VisibilityOutlinedIcon sx={{ fontSize: 20, color: isDark ? '#79c0ff' : '#58a6ff' }} />
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: 600, 
            color: 'text.secondary',
            fontSize: '0.875rem',
            letterSpacing: 0.5,
          }}
        >
          {t('home.recentlyViewed')}
        </Typography>
      </Box>

      {/* Аватары - горизонтальная полоса */}
      {isLoading ? (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} variant="circular" width={AVATAR_SIZE} height={AVATAR_SIZE} />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            justifyContent: 'center',
            maxWidth: '100%',
            py: 0.5,
            px: 1,
            '&::-webkit-scrollbar': { height: 4 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)',
            },
          }}
        >
          {masters.slice(0, limit).map((m: any) => {
            const src = mediaUrl(m?.avatarUrl || m?.avatarFile?.path || null);
            const firstName = m?.firstName || displayName(m).split(' ')[0] || '?';
            return (
              <Tooltip key={m.id} title={tooltipText(m)} placement="bottom" arrow enterDelay={400}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => slugOrId(m) && navigate(`/masters/${slugOrId(m)}`)}
                  sx={{
                    flexShrink: 0,
                    width: AVATAR_SIZE,
                    height: AVATAR_SIZE,
                    borderRadius: '50%',
                    border: '2px solid',
                    borderColor: 'background.paper',
                    overflow: 'hidden',
                    p: 0,
                    cursor: 'pointer',
                    bgcolor: 'transparent',
                    boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.08)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'scale(1.1)',
                      boxShadow: isDark ? '0 2px 8px rgba(123,97,255,0.4)' : '0 2px 8px rgba(107,78,255,0.25)',
                    },
                  }}
                >
                  {src ? (
                    <LazyImage
                      src={src}
                      alt={firstName}
                      objectFit="cover"
                      skeletonHeight={AVATAR_SIZE}
                      skeletonWidth={AVATAR_SIZE}
                      style={{ width: '100%', height: '100%', display: 'block' }}
                    />
                  ) : (
                    <AvatarPlaceholder id={m?.id} name={firstName} height={AVATAR_SIZE} variant="default" />
                  )}
                </Box>
              </Tooltip>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
