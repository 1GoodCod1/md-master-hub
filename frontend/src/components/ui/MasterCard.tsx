import { Card, CardActionArea, CardContent, Chip, Stack, Typography, Box, useTheme, Tooltip } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import PlaceIcon from '@mui/icons-material/Place';
import VerifiedIcon from '@mui/icons-material/Verified';
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined';
import NewReleasesOutlinedIcon from '@mui/icons-material/NewReleasesOutlined';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { mediaUrl } from '@/utils/media';
import { AvatarPlaceholder } from '@/components/ui/AvatarPlaceholder';
import { LazyImage } from '@/components/ui/LazyImage';
import { OnlineStatusBadge } from '@/components/ui/OnlineStatusBadge';
import { mastersApi } from '@/features/masters/mastersApi';
import { useAppDispatch } from '@/app/hooks';

export function MasterCard({ master, compact = false, onlyAvatar = false, reasons, popularBadge = false, sectionBadge } : {
  master: any;
  compact?: boolean;
  onlyAvatar?: boolean;
  /** Причины рекомендации — отображаются симметрично внизу карточки */
  reasons?: string[];
  /** Бейдж «Популярный» + профессия, порядок Figma (имя → профессия → рейтинг → город) */
  popularBadge?: boolean;
  /** Бейдж раздела в правом углу: popular = «Популярные мастера», new = «Новые мастера» */
  sectionBadge?: 'popular' | 'new';
}) {
  const { t } = useTranslation();
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const masterId = master.slug || master.id;

  const handleMouseEnter = () => {
    if (masterId) {
      dispatch(mastersApi.util.prefetch('mastersById', { id: masterId }, { force: false }));
    }
  };

  const firstName = master?.firstName || master?.displayName?.split(' ')[0] || master?.name?.split(' ')[0] || t('common.masterCard.masterNameFallback');
  const displayName = master?.displayName || [master?.firstName, master?.lastName].filter(Boolean).join(' ').trim() || firstName;
  const city = master?.city?.name;
  const rating = master?.rating ?? master?.avgRating;
  const categoryName = master?.category?.name;

  const avatarSrc = mediaUrl(master?.avatarUrl || master?.avatarFile?.path || null);

  const rawTariff = (master?.effectiveTariffType ?? master?.tariffType ?? master?.tariff ?? 'BASIC') as
    | 'BASIC'
    | 'VIP'
    | 'PREMIUM';

  const expRaw = master?.tariffExpiresAt ?? master?.planExpiresAt ?? null;
  const expMs = expRaw ? new Date(expRaw).getTime() : 0;
  const isActivePaid = rawTariff !== 'BASIC' && !!expMs && expMs > Date.now();

  const effectiveTariff: 'BASIC' | 'VIP' | 'PREMIUM' =
    rawTariff === 'BASIC' ? 'BASIC' : isActivePaid ? rawTariff : 'BASIC';

  const isVip = effectiveTariff === 'VIP';
  const isPremium = effectiveTariff === 'PREMIUM';

  const placeholderVariant = isVip ? 'vip' : isPremium ? 'premium' : 'default';
  
  // Render stars based on rating with precision
  const renderStars = (ratingValue: number) => {
    const stars = [];
    const fullStars = Math.floor(ratingValue);
    const decimal = ratingValue % 1;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIcon key={i} sx={{ fontSize: 14, color: '#FFB800' }} />);
      } else if (i === fullStars && decimal > 0) {
        const fillPercentage = decimal * 100;
        stars.push(
          <Box
            key={i}
            sx={{
              position: 'relative',
              display: 'inline-block',
              width: 14,
              height: 14,
            }}
          >
            <StarIcon
              sx={{
                fontSize: 14,
                color: isDark ? 'rgba(255, 255, 255, 0.2)' : '#e0e0e0',
                position: 'absolute',
                top: 0,
                left: 0,
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${fillPercentage}%`,
                height: '100%',
                overflow: 'hidden',
              }}
            >
              <StarIcon
                sx={{
                  fontSize: 14,
                  color: '#FFB800',
                }}
              />
            </Box>
          </Box>
        );
      } else {
        // Empty star — outline only (Figma)
        stars.push(<StarBorderIcon key={i} sx={{ fontSize: 14, color: isDark ? 'rgba(255, 255, 255, 0.25)' : '#bdbdbd' }} />);
      }
    }
    return stars;
  };

  const isVerified = master?.user?.isVerified ?? master?.isVerified;
  const cornerIconSize = 20;
  const cornerIconBox = (icon: React.ReactNode, bg: string, title: string) => (
    <Tooltip title={title} placement="left" arrow enterDelay={300}>
      <Box
        sx={{
          width: cornerIconSize + 8,
          height: cornerIconSize + 8,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: bg,
          color: '#fff',
        }}
      >
        {icon}
      </Box>
    </Tooltip>
  );

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: compact ? 3 : 1,
        height: '100%',
        overflow: 'visible',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
        transition: 'transform 0.25s ease',
        '&:hover': {
          transform: 'scale(1.01)',
        },
      }}
    >
      <CardActionArea
        onClick={() => nav(`/masters/${master.slug || master.id}`)}
        onMouseEnter={handleMouseEnter}
        sx={{ height: '100%', p: 0, display: 'flex', flexDirection: 'column', pt: 4, pb: compact ? 1.5 : 2.5, position: 'relative' }}
      >
        {/* Правый верхний угол: иконки статуса (раздел + тариф), при наведении — тултип с описанием */}
        <Stack
          direction="column"
          alignItems="flex-end"
          spacing={0.75}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 2,
          }}
        >
          {sectionBadge === 'popular' && cornerIconBox(
            <WhatshotOutlinedIcon sx={{ fontSize: cornerIconSize }} />,
            isDark ? '#D4A574' : '#E07C3C',
            t('common.masterCard.popularTooltip'),
          )}
          {sectionBadge === 'new' && cornerIconBox(
            <NewReleasesOutlinedIcon sx={{ fontSize: cornerIconSize }} />,
            isDark ? '#5B9BD5' : '#0D9488',
            t('common.masterCard.newTooltip'),
          )}
          {isVip && cornerIconBox(
            <StarIcon sx={{ fontSize: cornerIconSize }} />,
            isDark ? '#D4A84B' : '#B8860B',
            t('common.masterCard.vipTooltip'),
          )}
          {isPremium && cornerIconBox(
            <WorkspacePremiumIcon sx={{ fontSize: cornerIconSize }} />,
            isDark ? '#B23A48' : '#A63D5C',
            t('common.masterCard.premiumTooltip'),
          )}
        </Stack>

        {/* Avatar section - centered, без бейджей над фото */}
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mb: 1,
            zIndex: 1,
          }}
        >
          {avatarSrc ? (
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                overflow: 'hidden',
                border: popularBadge ? '2px solid' : '3px solid',
                borderColor: popularBadge ? '#9CA8D4' : 'background.paper',
                boxShadow: 'none',
              }}
            >
              <LazyImage
                src={avatarSrc}
                alt={firstName}
                objectFit="cover"
                skeletonHeight={80}
                skeletonWidth={80}
                style={{ borderRadius: '50%' }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                overflow: 'hidden',
                border: popularBadge ? '2px solid' : '3px solid',
                borderColor: popularBadge ? '#9CA8D4' : 'background.paper',
                boxShadow: 'none',
              }}
            >
              <AvatarPlaceholder id={master?.id} name={firstName} height={80} variant={placeholderVariant} />
            </Box>
          )}

          <Box sx={{ position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)', zIndex: 2 }}>
            <OnlineStatusBadge
              isOnline={master?.isOnline}
              lastActivityAt={master?.lastActivityAt}
              variant="dot"
              size="small"
            />
          </Box>
        </Box>

        {/* Content section - centered */}
        {onlyAvatar ? null : (
          <CardContent sx={{ flex: 1, p: compact ? 2 : 2.5, pt: 0, pb: compact ? 1.5 : 2.5, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <Stack spacing={compact ? 1.5 : 2} sx={{ width: '100%', alignItems: 'center' }}>
              {/* Name — full name when popularBadge; галочка верификации после имени */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                <Typography
                  variant={compact ? 'subtitle1' : 'h6'}
                  sx={{
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: 'text.primary',
                    fontSize: compact ? '1rem' : '1.15rem',
                  }}
                >
                  {popularBadge ? displayName : firstName}
                </Typography>
                {isVerified && (
                  <VerifiedIcon
                    sx={{
                      fontSize: compact ? 18 : 20,
                      color: isDark ? '#22C55E' : '#16A34A',
                    }}
                    aria-label={t('masters.verified')}
                  />
                )}
              </Box>

              {/* Profession (category) — на всех компактных карточках при наличии категории */}
              {categoryName && (popularBadge || compact) && (
                <Typography
                  variant="body2"
                  sx={{
                    color: popularBadge ? '#8A9DDB' : isDark ? 'rgba(255,255,255,0.7)' : '#6B7280',
                    fontSize: '0.875rem',
                    fontWeight: 400,
                  }}
                >
                  {categoryName}
                </Typography>
              )}

              {/* City and Rating — order: rating then city when popularBadge, else city then rating */}
              {popularBadge ? (
                <>
                  {typeof rating === 'number' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>{renderStars(rating)}</Stack>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.875rem', fontWeight: 500, ml: 0.5 }}>
                        {rating.toFixed(1)}
                      </Typography>
                    </Box>
                  )}
                  {city && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                      <PlaceIcon sx={{ fontSize: 16, color: 'inherit' }} />
                      <Typography variant="body2" sx={{ color: 'inherit', fontSize: '0.875rem', fontWeight: 400 }}>{city}</Typography>
                    </Box>
                  )}
                </>
              ) : (
                <Stack spacing={1.5} sx={{ width: '100%', alignItems: 'center' }}>
                  {city && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: compact && !isDark ? '#4A90E2' : 'text.secondary' }}>
                      <PlaceIcon sx={{ fontSize: 16, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                      <Typography variant="body2" sx={{ color: compact && !isDark ? '#4A90E2' : 'text.secondary', fontSize: '0.875rem', fontWeight: 400 }}>{city}</Typography>
                    </Box>
                  )}
                  {typeof rating === 'number' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>{renderStars(rating)}</Stack>
                      <Typography variant="body2" sx={{ color: compact ? 'text.primary' : 'text.secondary', fontSize: '0.875rem', fontWeight: 500, ml: 0.5 }}>{rating.toFixed(1)}</Typography>
                    </Box>
                  )}
                </Stack>
              )}

              {!compact && master?.description && (
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    mt: 1,
                    lineHeight: 1.5,
                    fontSize: '0.875rem',
                    textAlign: 'center',
                  }}
                >
                  {String(master.description).slice(0, 120)}...
                </Typography>
              )}

              {/* Слот причин рекомендации — только при наличии reasons, без лишнего отступа снизу */}
              {compact && reasons?.length ? (
                <Stack
                  direction="row"
                  flexWrap="wrap"
                  justifyContent="center"
                  gap={0.5}
                  sx={{ mt: 1, alignContent: 'center' }}
                >
                  {reasons.slice(0, 2).map((reasonKey: string, idx: number) => {
                    const label = /^[a-z_]+$/.test(reasonKey)
                      ? t(`home.recommendationReasons.${reasonKey}`)
                      : reasonKey;
                    return (
                      <Chip
                        key={idx}
                        label={label}
                        size="small"
                        icon={<StarIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          height: 24,
                          fontSize: '0.7rem',
                          bgcolor: isDark ? 'primary.dark' : 'primary.main',
                          color: 'primary.contrastText',
                          '& .MuiChip-icon': { color: 'inherit' },
                        }}
                      />
                    );
                  })}
                </Stack>
              ) : null}
            </Stack>
          </CardContent>
        )}
      </CardActionArea>
    </Card>
  );
}
