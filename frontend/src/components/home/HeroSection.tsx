import {
  Box,
  Button,
  Stack,
  Typography,
  useTheme,
  TextField,
  InputAdornment,
  Paper,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import { useState, FormEvent, useMemo } from 'react';
import { useMastersLandingStatsQuery } from '@/features/masters/mastersApi';

const HERO_BLUE = '#4A90E2';
const HERO_PURPLE = '#7B68EE';
const HERO_GREEN = '#22C55E';
const HERO_ORANGE = '#F97316';

/** Гармоничная тёплая палитра для dark mode — один акцент, без контраста */
const DARK_ACCENT = '#E8A87C';        // мягкий корал/янтарь — кнопки, заголовок
const DARK_ACCENT_HOVER = '#EDB892'; // светлее при hover
const DARK_ACCENT_SOFT = '#C9A86C';  // приглушённый золотой — второй акцент в заголовке
/** Цвета статистики в dark mode — тёплые, приглушённые */
const DARK_STATS = ['#E8A87C', '#8FBC8F', '#C9A86C', '#D4956A'] as const; // корал, шалфей, золото, терракота

interface HeroSectionProps {
  isAuthed: boolean;
}

export const HeroSection = ({ isAuthed }: HeroSectionProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';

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
    const { verifiedMastersCount, verifiedOnlineMastersCount, completedProjectsCount, averageRating } = landingStats;
    const projectsStr =
      completedProjectsCount != null && completedProjectsCount >= 1000
        ? `${(completedProjectsCount / 1000).toFixed(completedProjectsCount >= 10000 ? 0 : 1)}K+`
        : `${completedProjectsCount ?? 0}+`;
    const ratingStr =
      averageRating != null && typeof averageRating === 'number' && !Number.isNaN(averageRating)
        ? averageRating.toFixed(1)
        : '4.9';
    return {
      verified: `${verifiedMastersCount ?? 0}+`,
      projects: projectsStr,
      rating: ratingStr,
      support: '24/7',
      statusText: t('home.heroStatusWithCount', { count: verifiedOnlineMastersCount ?? 0 }),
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
        mb: { xs: 6, md: 10 },
        textAlign: 'center',
        position: 'relative',
        background: isDark
          ? 'linear-gradient(180deg, transparent 0%, rgba(40, 35, 32, 0.5) 70%)'
          : 'linear-gradient(180deg, transparent 0%, rgba(147, 197, 253, 0.12) 50%, rgba(196, 181, 253, 0.08) 100%)',
        borderRadius: 3,
        py: { xs: 4, md: 5 },
        px: { xs: 1, sm: 2 },
      }}
    >
      {/* Status pill */}
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 1,
          mb: 3,
          borderRadius: 10,
          bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
          color: 'text.secondary',
          fontSize: '0.875rem',
          fontWeight: 500,
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: HERO_GREEN,
            flexShrink: 0,
          }}
        />
        <WhatshotOutlinedIcon sx={{ fontSize: 18, color: isDark ? DARK_ACCENT : HERO_ORANGE }} />
        {stats.statusText}
      </Box>

      {/* Headline */}
      <Typography
        variant="h3"
        component="h1"
        sx={{
          fontWeight: 600,
          color: 'text.primary',
          mb: 1,
          fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.75rem' },
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
        }}
      >
        {t('home.heroTitleLine1')}
      </Typography>
      <Typography
        component="span"
        sx={{
          display: 'block',
          fontWeight: 700,
          fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          mb: 2,
        }}
      >
        <Box component="span" sx={{ color: isDark ? DARK_ACCENT : HERO_BLUE }}>
          {t('home.heroTitleLine2Masters')}{' '}
        </Box>
        <Box component="span" sx={{ color: isDark ? DARK_ACCENT_SOFT : HERO_PURPLE }}>
          {t('home.heroTitleLine2From')}
        </Box>
      </Typography>

      <Typography
        variant="body1"
        sx={{
          color: 'text.secondary',
          fontWeight: 400,
          mb: 4,
          maxWidth: '600px',
          mx: 'auto',
          lineHeight: 1.6,
          fontSize: { xs: '0.95rem', md: '1rem' },
        }}
      >
        {t('home.subtitle')}
      </Typography>

      {/* Search bar */}
      <Paper
        component="form"
        onSubmit={handleSearch}
        elevation={isDark ? 0 : 2}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: 'stretch',
          maxWidth: 720,
          mx: 'auto',
          mb: 3,
          borderRadius: 2,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: isDark
            ? '0 4px 20px rgba(0,0,0,0.3)'
            : '0 4px 20px rgba(74, 144, 226, 0.15)',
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
          sx={{
            borderRadius: 0,
            minWidth: { xs: '100%', sm: 120 },
            py: 1.75,
            bgcolor: isDark ? DARK_ACCENT : HERO_BLUE,
            color: '#fff',
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '1rem',
            '&:hover': {
              bgcolor: isDark ? DARK_ACCENT_HOVER : '#3a7bc8',
            },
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
        sx={{ mb: 5 }}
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
            bgcolor: isDark ? DARK_ACCENT : HERO_BLUE,
            color: '#fff',
            boxShadow: isDark
              ? '0 2px 12px rgba(232, 168, 124, 0.35)'
              : '0 2px 12px rgba(74, 144, 226, 0.4)',
            '&:hover': {
              bgcolor: isDark ? DARK_ACCENT_HOVER : '#3a7bc8',
              boxShadow: isDark
                ? '0 4px 16px rgba(232, 168, 124, 0.45)'
                : '0 4px 16px rgba(74, 144, 226, 0.5)',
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
              borderColor: isDark ? DARK_ACCENT : 'divider',
              color: isDark ? DARK_ACCENT : 'text.primary',
              px: 4,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: isDark ? DARK_ACCENT_HOVER : HERO_BLUE,
                bgcolor: isDark ? 'rgba(232, 168, 124, 0.1)' : 'rgba(74, 144, 226, 0.06)',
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
        sx={{ gap: 2 }}
      >
        {[
          { value: stats.verified, labelKey: 'statVerified', color: isDark ? DARK_STATS[0] : HERO_BLUE },
          { value: stats.projects, labelKey: 'statProjects', color: isDark ? DARK_STATS[1] : HERO_GREEN },
          { value: stats.rating, labelKey: 'statRating', color: isDark ? DARK_STATS[2] : HERO_PURPLE },
          { value: stats.support, labelKey: 'statSupport', color: isDark ? DARK_STATS[3] : HERO_ORANGE },
        ].map(({ value, labelKey, color }) => (
          <Paper
            key={labelKey}
            elevation={0}
            sx={{
              px: 3,
              py: 2,
              minWidth: { xs: '100%', sm: 140 },
              maxWidth: 200,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'background.paper',
              boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 2px 12px rgba(0,0,0,0.06)',
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: '1.5rem', color }}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              {t(`home.${labelKey}`)}
            </Typography>
          </Paper>
        ))}
      </Stack>

      {!isAuthed && (
        <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
          <Button
            component={RouterLink}
            to="/login"
            variant="text"
            sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 400 }}
          >
            {t('home.masterLogin')}
          </Button>
          <Button
            component={RouterLink}
            to="/register"
            variant="text"
            sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 400 }}
          >
            {t('nav.register')}
          </Button>
        </Stack>
      )}
    </Box>
  );
};
