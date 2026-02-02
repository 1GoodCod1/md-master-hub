import { Box, Button, IconButton, Stack, Typography, alpha, useTheme, Chip, Tooltip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import VerifiedIcon from '@mui/icons-material/Verified';
import StarIcon from '@mui/icons-material/Star';
import PlaceIcon from '@mui/icons-material/Place';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { LazyImage } from '@/components/ui/LazyImage';
import { AvatarPlaceholder } from '@/components/ui/AvatarPlaceholder';
import { OnlineStatusBadge } from '@/components/ui/OnlineStatusBadge';
import { mediaUrl } from '@/utils/media';

interface MasterProfileHeroProps {
  title: string;
  slug: string;
  avatarUrl?: string | null;
  categoryName?: string | null;
  cityName?: string | null;
  rating?: number | null;
  isVerified?: boolean;
  isOnline?: boolean;
  lastActivityAt?: string | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  favoriteLoading: boolean;
  favoriteAnimation: boolean;
  isClient: boolean;
  availabilityStatus?: string;
  isMasterAvailable?: boolean;
  currentActiveLeads?: number;
  maxActiveLeads?: number;
}

export const MasterProfileHero = ({
  title,
  slug,
  avatarUrl,
  categoryName,
  cityName,
  rating,
  isVerified,
  isOnline,
  lastActivityAt,
  isFavorite,
  onToggleFavorite,
  favoriteLoading,
  favoriteAnimation,
  isClient,
  availabilityStatus = 'AVAILABLE',
  isMasterAvailable = true,
  currentActiveLeads = 0,
  maxActiveLeads = 5,
}: MasterProfileHeroProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const accent = theme.palette.primary.main;
  const isDark = theme.palette.mode === 'dark';

  const avatarSrc = mediaUrl(avatarUrl);

  const showUnavailable = !isMasterAvailable || availabilityStatus !== 'AVAILABLE';
  const unavailableLabel =
    availabilityStatus === 'BUSY'
      ? t('masterDetails.masterIsBusy', 'Busy')
      : availabilityStatus === 'OFFLINE'
        ? t('masterDetails.masterIsOffline', 'Offline')
        : t('masterDetails.leadsLimitReached', 'Full');
  const unavailableTooltip =
    availabilityStatus === 'AVAILABLE'
      ? t('masterDetails.leadsLimitDescription', { currentActiveLeads, maxActiveLeads })
      : t('masterDetails.unavailableDescription', 'Subscribe to be notified when available.');

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 3,
        mb: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: isDark
          ? '0 4px 24px rgba(0,0,0,0.2)'
          : '0 4px 24px rgba(13, 148, 136, 0.08)',
      }}
    >
      {/* Accent top bar */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${accent} 0%, ${alpha(accent, 0.6)} 100%)`,
        }}
      />

      {/* Верхний правый угол: Online status + Availability */}
      <Box
        sx={{
          position: 'absolute',
          top: 12,
          right: { xs: 16, sm: 20, md: 24 },
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 0.5,
        }}
      >
        {(isOnline || lastActivityAt) && (
          <OnlineStatusBadge
            isOnline={isOnline}
            lastActivityAt={lastActivityAt}
            variant="text"
            size="medium"
            showLabel={true}
          />
        )}
        {showUnavailable && (
          <Tooltip title={unavailableTooltip} arrow placement="left">
            <Chip
              icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
              label={unavailableLabel}
              size="small"
              sx={{
              height: 24,
              fontSize: '0.75rem',
              fontWeight: 600,
              bgcolor: availabilityStatus === 'OFFLINE' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              color: availabilityStatus === 'OFFLINE' ? 'error.main' : 'warning.main',
              border: '1px solid',
              borderColor: availabilityStatus === 'OFFLINE' ? 'error.main' : 'warning.main',
              '& .MuiChip-icon': { color: 'inherit' },
            }}
            />
          </Tooltip>
        )}
      </Box>

      <Box sx={{ pt: 3, pb: 3, px: { xs: 2, sm: 3, md: 4 } }}>
        {/* Breadcrumb */}
        <Box
          component={RouterLink}
          to="/masters"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'text.secondary',
            textDecoration: 'none',
            fontSize: '0.875rem',
            mb: 2,
            '&:hover': { color: accent },
            transition: 'color 0.2s',
          }}
        >
          <ArrowBackIcon sx={{ fontSize: 18 }} />
          {t('nav.masters')}
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={3}
          alignItems={{ xs: 'center', sm: 'flex-start' }}
        >
          {/* Avatar */}
          <Box
            sx={{
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                width: { xs: 100, sm: 120 },
                height: { xs: 100, sm: 120 },
                borderRadius: '50%',
                overflow: 'hidden',
                border: '4px solid',
                borderColor: alpha(accent, 0.2),
                boxShadow: `0 8px 32px ${alpha(accent, 0.15)}`,
              }}
            >
              {avatarSrc ? (
                <LazyImage
                  src={avatarSrc}
                  alt={title}
                  objectFit="cover"
                  skeletonHeight={120}
                  skeletonWidth={120}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <AvatarPlaceholder id={slug} name={title} height={120} variant="default" />
              )}
            </Box>
            {(isOnline || lastActivityAt) && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 4,
                  right: 4,
                }}
              >
                <OnlineStatusBadge
                  isOnline={isOnline}
                  lastActivityAt={lastActivityAt}
                  variant="dot"
                  size="medium"
                />
              </Box>
            )}
          </Box>

          {/* Info + Actions */}
          <Box sx={{ flex: 1, minWidth: 0, textAlign: { xs: 'center', sm: 'left' } }}>
            <Stack direction="row" alignItems="center" justifyContent={{ xs: 'center', sm: 'flex-start' }} spacing={1} flexWrap="wrap">
              <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
                {title}
              </Typography>
              {isVerified && (
                <VerifiedIcon sx={{ fontSize: 24, color: 'success.main' }} titleAccess={t('masters.verified')} />
              )}
            </Stack>

            {(categoryName || cityName) && (
              <Stack
                direction="row"
                spacing={2}
                sx={{ mt: 0.5, color: 'text.secondary' }}
                justifyContent={{ xs: 'center', sm: 'flex-start' }}
                flexWrap="wrap"
              >
                {categoryName && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <WorkOutlineIcon sx={{ fontSize: 18 }} />
                    <Typography variant="body1">{categoryName}</Typography>
                  </Box>
                )}
                {cityName && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <PlaceIcon sx={{ fontSize: 18 }} />
                    <Typography variant="body1">{cityName}</Typography>
                  </Box>
                )}
              </Stack>
            )}

            {typeof rating === 'number' && (
              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 1 }} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                <StarIcon sx={{ fontSize: 20, color: 'warning.main' }} />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {rating.toFixed(1)}
                </Typography>
                <Typography variant="body2" color="text.secondary">/ 5</Typography>
              </Stack>
            )}

            {/* Actions */}
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ mt: 2 }}
              flexWrap="wrap"
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
            >
              {isClient && (
                <IconButton
                  onClick={onToggleFavorite}
                  disabled={favoriteLoading}
                  sx={{
                    width: 44,
                    height: 44,
                    color: isFavorite ? '#DC143C' : 'text.secondary',
                    border: '1px solid',
                    borderColor: isFavorite ? '#DC143C' : 'divider',
                    bgcolor: isFavorite ? alpha('#DC143C', 0.1) : 'transparent',
                    '&:hover:not(:disabled)': {
                      bgcolor: isFavorite ? alpha('#DC143C', 0.18) : 'action.hover',
                      borderColor: isFavorite ? '#B22222' : accent,
                    },
                    transition: 'all 0.2s',
                    animation: favoriteAnimation ? 'heartPop 0.5s ease' : 'none',
                    '@keyframes heartPop': {
                      '0%': { transform: 'scale(1)' },
                      '50%': { transform: 'scale(1.2)' },
                      '100%': { transform: 'scale(1)' },
                    },
                  }}
                >
                  {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              )}
              <Button
                component={RouterLink}
                to={`/masters/${slug}/book`}
                variant="contained"
                size="large"
                startIcon={<CalendarTodayIcon />}
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 3,
                  boxShadow: `0 4px 14px ${alpha(accent, 0.4)}`,
                  '&:hover': {
                    boxShadow: `0 6px 20px ${alpha(accent, 0.5)}`,
                    transform: 'translateY(-1px)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                {t('masterDetails.bookAppointment')}
              </Button>
              <Button
                component={RouterLink}
                to="/masters"
                variant="outlined"
                size="large"
                sx={{
                  borderRadius: 2,
                  px: 2.5,
                  borderColor: 'divider',
                  '&:hover': {
                    borderColor: accent,
                    bgcolor: alpha(accent, 0.06),
                  },
                }}
              >
                {t('common.back')}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};
