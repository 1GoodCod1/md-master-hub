import { Box, useTheme, Fade } from '@mui/material';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { useTranslation } from 'react-i18next';
import { unwrapList } from '@/utils/unwrapList';
import { useAppSelector } from '@/app/hooks';
import { useMastersPopularQuery, useMastersNewQuery } from '@/features/masters/mastersApi';
import { selectIsAuthed } from '@/features/auth/selectors';
import { RecentlyViewed } from '@/components/home/recommendations/RecentlyViewed';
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
        component="main"
        sx={{
          position: 'relative',
          minHeight: '100vh',
          width: '100%',
          bgcolor: 'background.default',
        }}
      >
        {/* Верхний блок без padding — на всю ширину */}
        <Box component="section" sx={{ position: 'relative' }}>
          <HeroSection isAuthed={isAuthed} />
        </Box>

        {/* Нижние блоки с padding */}
        <Box
          component="section"
          sx={{
            position: 'relative',
            bgcolor: isDark ? undefined : '#F8F9FA',
            px: { xs: 3, sm: 4, md: '130px' },
            pb: { xs: 4, md: 6 },
          }}
        >
          <RecentlyViewed limit={8} />

          <MastersGridSection
            title={t('home.popularMasters')}
            subtitle={t('home.popularSubtitle')}
            masters={popularList}
            isLoading={popular.isLoading}
            isError={popular.isError}
            error={popular.error}
            onRetry={popular.refetch}
            icon={StarBorderIcon}
            iconBgColor={isDark ? '#ff8a50' : '#FF6B35'}
            horizontalScroll
            sectionBg
            popularBadge
            sectionBadge="popular"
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
            iconBgColor={isDark ? undefined : '#4A90E2'}
            horizontalScroll
            sectionBg
            sectionBadge="new"
          />

          <QuickFiltersSection />

          <FAQSection />
        </Box>
      </Box>
    </Fade>
  );
}
