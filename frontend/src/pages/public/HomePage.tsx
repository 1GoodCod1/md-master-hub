import { Box, Container, useTheme, Fade } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { useTranslation } from 'react-i18next';
import { unwrapList } from '@/utils/unwrapList';
import { useAppSelector } from '@/app/hooks';
import { useMastersPopularQuery, useMastersNewQuery } from '@/features/masters/mastersApi';
import { selectIsAuthed } from '@/features/auth/selectors';
import { RecommendedMasters } from '@/components/recommendations/RecommendedMasters';
import { RecentlyViewed } from '@/components/recommendations/RecentlyViewed';
import { HeroSection } from '@/components/home/HeroSection';
import { QuickFiltersSection } from '@/components/home/QuickFiltersSection';
import { FAQSection } from '@/components/home/FAQSection';
import { MastersGridSection } from '@/components/home/MastersGridSection';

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
          <HeroSection isAuthed={isAuthed} />

          <Box sx={{ mb: { xs: 6, md: 10 } }}>
            <RecentlyViewed limit={8} horizontal={true} />
          </Box>

          <Box sx={{ mb: { xs: 6, md: 10 } }}>
            <RecommendedMasters limit={6} />
          </Box>

          <MastersGridSection
            title={t('home.popularMasters')}
            subtitle={t('home.popularSubtitle')}
            masters={popularList}
            isLoading={popular.isLoading}
            isError={popular.isError}
            error={popular.error}
            onRetry={popular.refetch}
            icon={EmojiEventsIcon}
            iconBgColor={isDark ? '#ff8a50' : '#FF6B35'}
          />

          <MastersGridSection
            title={t('home.newMasters')}
            subtitle={t('home.newSubtitle')}
            masters={newestList}
            isLoading={newest.isLoading}
            isError={newest.isError}
            error={newest.error}
            onRetry={newest.refetch}
            icon={GroupAddIcon}
          />

          <QuickFiltersSection />

          <FAQSection />
        </Container>
      </Box>
    </Fade>
  );
}
