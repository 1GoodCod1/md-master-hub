import { Grid, Stack, Typography, Box, Button, Container, Chip, Accordion, AccordionSummary, AccordionDetails, useTheme, Fade } from '@mui/material';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import FilterListIcon from '@mui/icons-material/FilterList';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Link } from '@mui/material';
import { useMastersPopularQuery, useMastersNewQuery } from '@/features/masters/mastersApi';
import { ErrorState } from '@/components/common/States';
import { MasterCard } from '@/components/ui/MasterCard';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { unwrapList } from '@/utils/unwrapList';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { RecommendedMasters } from '@/components/recommendations/RecommendedMasters';
import { RecentlyViewed } from '@/components/recommendations/RecentlyViewed';

export default function HomePage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isAuthed = useAppSelector(selectIsAuthed);
  const popular = useMastersPopularQuery({ limit: 8 } as any);
  const newest = useMastersNewQuery({ limit: 8 } as any);
  const isDark = theme.palette.mode === 'dark';

  const newestList = unwrapList(newest.data).slice(0, 8);
  const popularList = unwrapList(popular.data).slice(0, 8);

  return (
    <Fade in timeout={400}>
      <Box
        sx={{
          position: 'relative',
          minHeight: '100vh',
        py: { xs: 4, md: 8 },
        overflow: 'hidden',
        bgcolor: 'background.default',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: isDark 
            ? 'linear-gradient(135deg, rgba(26, 26, 26, 0.5) 0%, rgba(37, 37, 37, 0.3) 50%, rgba(26, 26, 26, 0.5) 100%)'
            : 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 50%, #fafafa 100%)',
          zIndex: 0,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '-20%',
          right: '-10%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 138, 80, 0.08) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(74, 144, 226, 0.08) 0%, transparent 70%)',
          zIndex: 0,
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          bottom: '-15%',
          left: '-8%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 138, 80, 0.06) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255, 107, 53, 0.06) 0%, transparent 70%)',
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '40%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '800px',
          height: '2px',
          background: isDark
            ? 'linear-gradient(90deg, transparent 0%, rgba(255, 138, 80, 0.1) 50%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(74, 144, 226, 0.1) 50%, transparent 100%)',
          zIndex: 0,
        }}
      />
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section */}
        <Box sx={{ mb: { xs: 6, md: 10 }, textAlign: 'center' }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              mb: 2,
              fontSize: { xs: '2rem', md: '2.75rem' },
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            {t('home.title')}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontWeight: 400,
              mb: 4,
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            {t('home.subtitle')}
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            sx={{ mb: 3 }}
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
                boxShadow: isDark 
                  ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                  : '0 2px 8px rgba(74, 144, 226, 0.3)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: isDark 
                    ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                    : '0 4px 12px rgba(74, 144, 226, 0.4)',
                },
              }}
            >
              {t('home.findMasters')}
            </Button>
            <Button
              component={RouterLink}
              to="/plans"
              variant="outlined"
              size="large"
              sx={{
                borderColor: 'divider',
                color: 'text.primary',
                px: 4,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '1rem',
                fontWeight: 500,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            >
              {t('nav.plans')}
            </Button>
          </Stack>
          {!isAuthed && (
            <Stack direction="row" spacing={2} justifyContent="center">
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

        {/* Recently Viewed Section */}
        <Box sx={{ mb: { xs: 6, md: 10 } }}>
          <RecentlyViewed limit={8} horizontal={true} />
        </Box>

        {/* Personalized Recommendations Section */}
        <Box sx={{ mb: { xs: 6, md: 10 } }}>
          <RecommendedMasters limit={6} />
        </Box>

        {/* Featured Masters Section */}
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
                  bgcolor: isDark ? '#ff8a50' : '#FF6B35',
                  color: '#fff',
                  boxShadow: isDark 
                    ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                    : '0 2px 8px rgba(255, 107, 53, 0.3)',
                }}
              >
                <EmojiEventsIcon sx={{ fontSize: 24 }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  fontSize: { xs: '1.5rem', md: '1.75rem' },
                }}
              >
                {t('home.popularMasters')}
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
              {t('home.popularSubtitle')}
            </Typography>
          </Box>
          {popular.isLoading ? (
            <CardsSkeleton count={4} />
          ) : popular.isError ? (
            <ErrorState error={popular.error as any} onRetry={popular.refetch} />
          ) : (
            <Grid container spacing={3}>
              {popularList.slice(0, 4).map((m: any) => (
                <Grid key={m.id} item xs={12} sm={6} md={3}>
                  <MasterCard
                    master={{
                      ...m,
                      displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || 'Master',
                    }}
                    compact
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* New Masters Section */}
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
                  bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                  color: '#fff',
                  boxShadow: isDark 
                    ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                    : '0 2px 8px rgba(74, 144, 226, 0.3)',
                }}
              >
                <GroupAddIcon sx={{ fontSize: 24 }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  fontSize: { xs: '1.5rem', md: '1.75rem' },
                }}
              >
                {t('home.newMasters')}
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
              {t('home.newSubtitle')}
            </Typography>
          </Box>
          {newest.isLoading ? (
            <CardsSkeleton count={4} />
          ) : newest.isError ? (
            <ErrorState error={newest.error as any} onRetry={newest.refetch} />
          ) : (
            <Grid container spacing={3}>
              {(newestList ?? []).slice(0, 4).map((m: any) => (
                <Grid key={m.id} item xs={12} sm={6} md={3}>
                  <MasterCard
                    master={{
                      ...m,
                      displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || 'Master',
                    }}
                    compact
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* Quick Filters Section */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 3,
            p: { xs: 3, md: 4 },
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
            <FilterListIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2', fontSize: 24 }} />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                fontSize: { xs: '1.25rem', md: '1.5rem' },
              }}
            >
              {t('home.quickFilters.title')}
            </Typography>
          </Stack>
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontWeight: 400,
              mb: 3,
              ml: 4.5,
            }}
          >
            {t('home.quickFilters.subtitle')}
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Chip
              icon={<CategoryIcon sx={{ color: 'text.secondary' }} />}
              label={t('home.quickFilters.filterByCategory')}
              component={RouterLink}
              to="/masters"
              clickable
              variant="outlined"
              sx={{
                textDecoration: 'none',
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 400,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            />
            <Chip
              icon={<LocationOnIcon sx={{ color: 'text.secondary' }} />}
              label={t('home.quickFilters.filterByCity')}
              component={RouterLink}
              to="/masters"
              clickable
              variant="outlined"
              sx={{
                textDecoration: 'none',
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 400,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            />
            <Chip
              icon={<StarIcon sx={{ color: 'text.secondary' }} />}
              label={t('home.quickFilters.sortByRating')}
              component={RouterLink}
              to="/masters?sortBy=rating&sortOrder=desc"
              clickable
              variant="outlined"
              sx={{
                textDecoration: 'none',
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 400,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            />
            <Chip
              icon={<VisibilityIcon sx={{ color: 'text.secondary' }} />}
              label={t('home.quickFilters.sortByViews')}
              component={RouterLink}
              to="/masters?sortBy=views&sortOrder=desc"
              clickable
              variant="outlined"
              sx={{
                textDecoration: 'none',
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 400,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            />
          </Stack>
        </Box>

        {/* FAQ Section */}
        <Box sx={{ mt: { xs: 6, md: 10 } }}>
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
                  bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                  color: '#fff',
                  boxShadow: isDark 
                    ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                    : '0 2px 8px rgba(74, 144, 226, 0.3)',
                }}
              >
                <HelpOutlineIcon sx={{ fontSize: 24 }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  fontSize: { xs: '1.5rem', md: '1.75rem' },
                }}
              >
                {t('faq.title')}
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
              {t('faq.subtitle')}
            </Typography>
          </Box>
          <Box
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
          >
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q1.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q1.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q2.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q2.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q3.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q3.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q4.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q4.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q5.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q5.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q6.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q6.answer')}
                </Typography>
              </AccordionDetails>
            </Accordion>
            <Accordion sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
                sx={{
                  px: 3,
                  py: 2.5,
                  '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  {t('faq.q7.question')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t('faq.q7.answer')}{' '}
                  <Link
                    component={RouterLink}
                    to="/contact"
                    sx={{
                      color: '#4A90E2',
                      textDecoration: 'none',
                      fontWeight: 500,
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    {t('footer.contact')}
                  </Link>{' '}
                  {t('faq.q7.linkSuffix', { defaultValue: 'page for more details and working hours.' })}
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Box>
        </Box>
      </Container>
      </Box>
    </Fade>
  );
}
