import {
  Box,
  Button,
  Stack,
  Typography,
  useTheme,
  TextField,
  InputAdornment,
  Paper,
  alpha,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useState, FormEvent, useMemo } from 'react';
import { useMastersLandingStatsQuery } from '@/features/masters/mastersApi';

interface HeroSectionProps {
  isAuthed: boolean;
}

export const HeroSection = ({ isAuthed }: HeroSectionProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const accent = theme.palette.primary.main;

  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const { data: landingStats } = useMastersLandingStatsQuery();

  const stats = useMemo(() => {
    if (!landingStats) {
      return {
        verified: '0+',
        projects: '0+',
        rating: '4.9',
        support: '24/7',
        statusText: t('home.heroStatus'),
      };
    }
    const {
      verifiedMastersCount,
      verifiedOnlineMastersCount,
      completedProjectsCount,
      averageRating,
    } = landingStats;
    const projectsStr =
      completedProjectsCount != null && completedProjectsCount >= 1000
        ? `${(completedProjectsCount / 1000).toFixed(completedProjectsCount >= 10000 ? 0 : 1)}K+`
        : `${completedProjectsCount ?? 0}+`;
    const ratingStr =
      averageRating != null &&
      typeof averageRating === 'number' &&
      !Number.isNaN(averageRating)
        ? averageRating.toFixed(1)
        : '4.9';
    return {
      verified: `${verifiedMastersCount ?? 0}+`,
      projects: projectsStr,
      rating: ratingStr,
      support: '24/7',
      statusText: t('home.heroStatusWithCount', {
        count: verifiedOnlineMastersCount ?? 0,
      }),
    };
  }, [landingStats, t]);

  const handleSearch = (e?: FormEvent) => {
    e?.preventDefault();
    const q = [searchQuery.trim(), locationQuery.trim()].filter(Boolean).join(' ');
    if (q) {
      navigate(`/masters?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/masters');
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        py: { xs: 5, sm: 6, md: 8 },
        px: { xs: 2, sm: 3 },
        textAlign: 'center',
      }}
    >
      {/* Gradient mesh background */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? `
              radial-gradient(ellipse 80% 50% at 50% -20%, ${alpha(accent, 0.15)} 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 90% 50%, ${alpha(accent, 0.08)} 0%, transparent 50%),
              radial-gradient(ellipse 50% 30% at 10% 80%, ${alpha(accent, 0.06)} 0%, transparent 50%)
            `
            : `
              radial-gradient(ellipse 80% 50% at 50% -20%, ${alpha(accent, 0.12)} 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 90% 50%, ${alpha(accent, 0.08)} 0%, transparent 50%),
              radial-gradient(ellipse 50% 30% at 10% 80%, ${alpha(accent, 0.05)} 0%, transparent 50%)
            `,
          pointerEvents: 'none',
        }}
      />

      {/* Status pill */}
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 1,
          mb: 3,
          borderRadius: '9999px',
          bgcolor: isDark ? alpha('#fff', 0.06) : alpha(accent, 0.08),
          border: '1px solid',
          borderColor: isDark ? alpha('#fff', 0.08) : alpha(accent, 0.12),
          color: 'text.secondary',
          fontSize: '0.875rem',
          fontWeight: 600,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'success.main',
            flexShrink: 0,
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.5 },
            },
          }}
        />
        <WhatshotOutlinedIcon sx={{ fontSize: 18, color: accent }} />
        {stats.statusText}
      </Box>

      {/* Headline */}
      <Typography
        variant="h3"
        component="h1"
        sx={{
          fontWeight: 700,
          color: 'text.primary',
          mb: 1,
          fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.75rem' },
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {t('home.heroTitleLine1')}
      </Typography>
      <Typography
        component="span"
        sx={{
          display: 'block',
          fontWeight: 800,
          fontSize: { xs: '2rem', sm: '2.75rem', md: '3.25rem' },
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          mb: 2,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box component="span" sx={{ color: accent }}>
          {t('home.heroTitleLine2Masters')}{' '}
        </Box>
        <Box component="span" sx={{ color: 'text.primary' }}>
          {t('home.heroTitleLine2From')}
        </Box>
      </Typography>

      <Typography
        variant="body1"
        sx={{
          color: 'text.secondary',
          fontWeight: 400,
          mb: 4,
          maxWidth: '560px',
          mx: 'auto',
          lineHeight: 1.65,
          fontSize: { xs: '0.9375rem', md: '1.0625rem' },
          position: 'relative',
          zIndex: 1,
        }}
      >
        {t('home.subtitle')}
      </Typography>

      {/* Search bar - glass style */}
      <Paper
        component="form"
        onSubmit={handleSearch}
        elevation={0}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: 'stretch',
          maxWidth: 680,
          mx: 'auto',
          mb: 3,
          borderRadius: 3,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: isDark ? alpha('#fff', 0.1) : alpha(accent, 0.2),
          bgcolor: isDark ? alpha('#1E293B', 0.8) : alpha('#fff', 0.9),
          backdropFilter: 'blur(12px)',
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.3)'
            : '0 8px 32px rgba(13, 148, 136, 0.12)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <TextField
          fullWidth
          placeholder={t('home.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="medium"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlinedIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
              </InputAdornment>
            ),
            sx: {
              borderRight: { sm: '1px solid' },
              borderColor: { sm: 'divider' },
              '& fieldset': { border: 'none' },
            },
          }}
          sx={{ flex: { sm: '1 1 0' } }}
        />
        <TextField
          fullWidth
          placeholder={t('home.locationPlaceholder')}
          value={locationQuery}
          onChange={(e) => setLocationQuery(e.target.value)}
          size="medium"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LocationOnOutlinedIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
              </InputAdornment>
            ),
            sx: {
              borderRight: { sm: '1px solid' },
              borderColor: { sm: 'divider' },
              '& fieldset': { border: 'none' },
            },
          }}
          sx={{ flex: { sm: '1 1 0' } }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          sx={{
            borderRadius: 0,
            minWidth: { xs: '100%', sm: 140 },
            py: 1.75,
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '1rem',
          }}
        >
          {t('home.searchButton')}
        </Button>
      </Paper>

      {/* CTA buttons */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        justifyContent="center"
        sx={{ mb: 5, position: 'relative', zIndex: 1 }}
      >
        <Button
          component={RouterLink}
          to="/masters"
          variant="contained"
          size="large"
          startIcon={<SearchOutlinedIcon />}
          sx={{
            px: 4,
            py: 1.5,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 600,
            boxShadow: `0 4px 14px ${alpha(accent, 0.4)}`,
            '&:hover': {
              boxShadow: `0 6px 20px ${alpha(accent, 0.5)}`,
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          {t('home.findMasters')}
        </Button>
        {!isAuthed && (
          <Button
            component={RouterLink}
            to="/plans"
            variant="outlined"
            size="large"
            startIcon={<AssignmentOutlinedIcon />}
            sx={{
              borderColor: isDark ? alpha('#fff', 0.25) : alpha(accent, 0.4),
              color: accent,
              px: 4,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 600,
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: accent,
                bgcolor: alpha(accent, 0.08),
              },
            }}
          >
            {t('home.viewPlans')}
          </Button>
        )}
      </Stack>

      {/* Stats cards */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        justifyContent="center"
        flexWrap="wrap"
        useFlexGap
        sx={{ gap: 2, position: 'relative', zIndex: 1 }}
      >
        {[
          { value: stats.verified, labelKey: 'statVerified' },
          { value: stats.projects, labelKey: 'statProjects' },
          { value: stats.rating, labelKey: 'statRating' },
          { value: stats.support, labelKey: 'statSupport' },
        ].map(({ value, labelKey }) => (
          <Paper
            key={labelKey}
            elevation={0}
            sx={{
              px: 3,
              py: 2,
              minWidth: { xs: '100%', sm: 130 },
              maxWidth: 180,
              borderRadius: 2,
              border: '1px solid',
              borderColor: isDark ? alpha('#fff', 0.06) : alpha(accent, 0.12),
              bgcolor: isDark ? alpha('#1E293B', 0.6) : alpha('#fff', 0.8),
              backdropFilter: 'blur(8px)',
              transition: 'all 0.25s ease',
              '&:hover': {
                borderColor: alpha(accent, 0.3),
                transform: 'translateY(-2px)',
              },
            }}
          >
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: '1.5rem',
                color: accent,
                letterSpacing: '-0.02em',
              }}
            >
              {value}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 500, mt: 0.25 }}
            >
              {t(`home.${labelKey}`)}
            </Typography>
          </Paper>
        ))}
      </Stack>

      {!isAuthed && (
        <Stack
          direction="row"
          spacing={2}
          justifyContent="center"
          sx={{ mt: 4, position: 'relative', zIndex: 1 }}
        >
          <Button
            component={RouterLink}
            to="/login"
            variant="text"
            sx={{
              color: 'text.secondary',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': { color: accent },
            }}
          >
            {t('home.masterLogin')}
          </Button>
          <Button
            component={RouterLink}
            to="/register"
            variant="text"
            sx={{
              color: 'text.secondary',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': { color: accent },
            }}
          >
            {t('nav.register')}
          </Button>
        </Stack>
      )}
    </Box>
  );
};
