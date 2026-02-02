import { Box, useTheme, Fade } from '@mui/material';
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { useTranslation } from 'react-i18next';
import { unwrapList } from '@/utils/unwrapList';
import { useAppSelector } from '@/app/hooks';
import { useMastersPopularQuery, useMastersNewQuery } from '@/features/masters/mastersApi';
import { selectIsAuthed } from '@/features/auth/selectors';
import { HeroSection } from '@/components/home/HeroSection';
import { QuickFiltersSection } from '@/components/home/QuickFiltersSection';
import { MastersGridSection } from '@/components/home/MastersGridSection';

export default function HomePage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isAuthed = useAppSelector(selectIsAuthed);
  const popular = useMastersPopularQuery({ limit: 5 } as any);
  const newest = useMastersNewQuery({ limit: 6 } as any);

  const newestList = unwrapList(newest.data).slice(0, 6);
  const popularList = unwrapList(popular.data).slice(0, 5);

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
            bgcolor: theme.palette.mode === 'dark' ? undefined : 'rgba(248, 247, 244, 0.8)',
            px: { xs: 3, sm: 4, md: 6, lg: 8 },
            pb: { xs: 5, md: 8 },
          }}
        >
          <MastersGridSection
            title={t('home.popularMasters')}
            subtitle={t('home.popularSubtitle')}
            masters={popularList}
            isLoading={popular.isLoading}
            isError={popular.isError}
            error={popular.error}
            onRetry={popular.refetch}
            icon={WhatshotOutlinedIcon}
            horizontalScroll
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
            horizontalScroll
            sectionBadge="new"
          />

          <QuickFiltersSection />
        </Box>
      </Box>
    </Fade>
  );
}
