import React from 'react';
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

export const MasterCard = React.memo(function MasterCard({ master, compact = false, onlyAvatar = false, reasons, sectionBadge } : {
  master: any;
  compact?: boolean;
  onlyAvatar?: boolean;
  reasons?: string[];
  popularBadge?: boolean;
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

  const starFilledColor = theme.palette.warning.main;
  const starEmptyColor = theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.25)' : 'action.disabled';
  const renderStars = (ratingValue: number) => {
    const stars = [];
    const fullStars = Math.floor(ratingValue);
    const decimal = ratingValue % 1;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIcon key={i} sx={{ fontSize: 14, color: starFilledColor }} />);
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
                color: starEmptyColor,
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
              <StarIcon sx={{ fontSize: 14, color: starFilledColor }} />
            </Box>
          </Box>
        );
      } else {
        stars.push(<StarBorderIcon key={i} sx={{ fontSize: 14, color: starEmptyColor }} />);
      }
    }
    return stars;
  };

  const isVerified = master?.user?.isVerified ?? master?.isVerified;
  const cornerIconSize = 20;
  
  const avatarBorderColor = isDark ? 'rgba(255, 255, 255, 0.2)' : '#ffffff';
  
  const badgeBg = {
    popular: isDark ? '#F59E0B' : '#D97706',
    new: theme.palette.primary.main,
    vip: isDark ? '#8B5CF6' : '#7C3AED',
    premium: isDark ? '#EC4899' : '#DB2777',
  };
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
          color: 'background.paper',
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
        borderRadius: 2,
        height: compact ? '239px' : '100%',
        overflow: 'hidden',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: isDark ? '0 12px 40px rgba(0,0,0,0.25)' : '0 12px 40px rgba(13, 148, 136, 0.1)',
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(13, 148, 136, 0.2)',
        },
      }}
    >
      <CardActionArea
        onClick={() => nav(`/masters/${master.slug || master.id}`)}
        onMouseEnter={handleMouseEnter}
        sx={{ height: '100%', p: '20px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}
      >
        {/* Правый верхний угол: бейджи */}
        <Stack
          direction="column"
          alignItems="flex-end"
          spacing={0.75}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 3,
          }}
        >
          {sectionBadge === 'popular' && cornerIconBox(
            <WhatshotOutlinedIcon sx={{ fontSize: cornerIconSize }} />,
            badgeBg.popular,
            t('common.masterCard.popularTooltip'),
          )}
          {sectionBadge === 'new' && cornerIconBox(
            <NewReleasesOutlinedIcon sx={{ fontSize: cornerIconSize }} />,
            badgeBg.new,
            t('common.masterCard.newTooltip'),
          )}
          {isVip && cornerIconBox(
            <StarIcon sx={{ fontSize: cornerIconSize }} />,
            badgeBg.vip,
            t('common.masterCard.vipTooltip'),
          )}
          {isPremium && cornerIconBox(
            <WorkspacePremiumIcon sx={{ fontSize: cornerIconSize }} />,
            badgeBg.premium,
            t('common.masterCard.premiumTooltip'),
          )}
        </Stack>

        {/* Avatar section - centered */}
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mb: 1,
            zIndex: 1,
            mt: 0,
          }}
        >
          {avatarSrc ? (
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '3px solid',
                borderColor: avatarBorderColor,
                boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 2px 8px rgba(0, 0, 0, 0.08)',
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
                border: '3px solid',
                borderColor: avatarBorderColor,
                boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
            >
              <AvatarPlaceholder id={master?.id} name={firstName} height={80} variant={placeholderVariant} />
            </Box>
          )}

          {/* Online status badge - справа внизу аватара */}
          <Box sx={{ 
            position: 'absolute', 
            bottom: 0, 
            right: 0, 
            zIndex: 2 
          }}>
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
          <CardContent sx={{ flex: 1, p: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', width: '100%' }}>
            <Stack spacing={compact ? 0.5 : 2} sx={{ width: '100%', alignItems: 'center' }}>
              {/* Name — только имя, галочка верификации после */}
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
                {firstName}
              </Typography>
                {isVerified && (
                  <VerifiedIcon
                    sx={{
                      fontSize: compact ? 18 : 20,
                      color: 'success.main',
                    }}
                    aria-label={t('masters.verified')}
                  />
                )}
              </Box>

              {/* Profession (category) */}
              {categoryName && (
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.875rem',
                    fontWeight: 400,
                    mt: 0,
                  }}
                >
                  {categoryName}
                </Typography>
              )}

              {/* Rating */}
              {typeof rating === 'number' && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                  <Stack direction="row" spacing={0.375} sx={{ alignItems: 'center' }}>{renderStars(rating)}</Stack>
                  <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.875rem', fontWeight: 400 }}>
                    {rating.toFixed(1)}
                  </Typography>
                </Box>
              )}

              {/* City */}
              {city && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mt: 0.5 }}>
                  <PlaceIcon sx={{ fontSize: 16, color: 'inherit' }} />
                  <Typography variant="body2" sx={{ color: 'inherit', fontSize: '0.875rem', fontWeight: 400 }}>{city}</Typography>
                </Box>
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
                          bgcolor: 'primary.main',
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
});
