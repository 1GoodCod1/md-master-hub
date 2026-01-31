import { useMemo, useState, useEffect } from 'react';
import { Box, Grid, Stack, TextField, MenuItem, Button, InputAdornment, Container, Typography, useTheme, Fade } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useMastersFiltersQuery, useMastersSearchQuery } from '@/features/masters/mastersApi';
import { useRecommendationsTrackMutation } from '@/features/recommendations/recommendationsApi';
import { ErrorState } from '@/components/common/States';
import { MasterCard } from '@/components/ui/MasterCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { unwrapList } from '@/utils/unwrapList';
import { useDebounce } from "@/utils/useDebounce";
import { SortBy, SortOrder, defaultSortOrder } from '@/types/sort';
import { RecentlyViewed } from '@/components/home/recommendations/RecentlyViewed';

export default function MastersPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMastersFiltersQuery();

  // Читаем параметры из URL
  const urlQ = searchParams.get('q');
  const urlSortBy = searchParams.get('sortBy') as SortBy | null;
  const urlSortOrder = searchParams.get('sortOrder') as SortOrder | null;
  const urlCategoryId = searchParams.get('categoryId');
  const urlCityId = searchParams.get('cityId');

  const [query, setQuery] = useState({
    page: 1,
    limit: 30,
    q: urlQ || '',
    categoryValue: urlCategoryId || '',
    cityValue: urlCityId || '',
    sortBy: (urlSortBy && ['all', 'createdAt', 'rating', 'views', 'leadsCount'].includes(urlSortBy) ? urlSortBy : 'all') as SortBy,
    sortOrder: (urlSortOrder && ['asc', 'desc'].includes(urlSortOrder) ? urlSortOrder : 'desc') as SortOrder,
  });

  // Синхронизируем изменения query с URL (кроме начальной загрузки)
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.q.trim()) {
      params.set('q', query.q.trim());
    }
    if (query.sortBy !== 'all') {
      params.set('sortBy', query.sortBy);
      params.set('sortOrder', query.sortOrder);
    }
    if (query.categoryValue) {
      params.set('categoryId', query.categoryValue);
    }
    if (query.cityValue) {
      params.set('cityId', query.cityValue);
    }
    setSearchParams(params, { replace: true });
  }, [query.q, query.sortBy, query.sortOrder, query.categoryValue, query.cityValue, setSearchParams]);

  const debouncedQ = useDebounce(query.q, 400);
  const [track] = useRecommendationsTrackMutation();

  // Трекаем фильтры (категория, город, поиск) для улучшения рекомендаций
  useEffect(() => {
    const searchQuery = debouncedQ.trim() || undefined;
    const categoryId = query.categoryValue || undefined;
    const cityId = query.cityValue || undefined;
    if (searchQuery || categoryId || cityId) {
      track({ action: 'filter', searchQuery, categoryId, cityId }).catch(() => {});
    }
  }, [debouncedQ, query.categoryValue, query.cityValue, track]);

  // распаковываем фильтры: {success:true, data:{cities,categories}}
  const fRoot: any = filters.data;
  const f: any = fRoot?.data ?? fRoot;

  const categories = unwrapList(f?.categories);
  const cities = unwrapList(f?.cities);

  // Как при регистрации: переводим по slug через auth.register.categoryNames / cityNames
  const getCategoryLabel = (c: any) => {
    const slug = c?.slug ?? c?.value;
    if (slug && t(`auth.register.categoryNames.${slug}`) !== `auth.register.categoryNames.${slug}`) {
      return t(`auth.register.categoryNames.${slug}`);
    }
    return c?.name ?? c?.value ?? '';
  };
  const getCityLabel = (c: any) => {
    const slug = c?.slug ?? c?.value;
    if (slug && t(`auth.register.cityNames.${slug}`) !== `auth.register.cityNames.${slug}`) {
      return t(`auth.register.cityNames.${slug}`);
    }
    return c?.name ?? c?.value ?? '';
  };
  const getCategoryValue = (c: any) => c?.value ?? c?.slug ?? c?.id ?? c?.name;
  const getCityValue = (c: any) => c?.value ?? c?.slug ?? c?.id ?? c?.name;

  const searchArgs = useMemo(() => {
    const a: any = {
      page: query.page,
      limit: query.limit,
      sortOrder: query.sortOrder,
    };

    if (debouncedQ.trim()) a.search = debouncedQ.trim();
    if (query.categoryValue) a.categoryId = query.categoryValue;
    if (query.cityValue) a.cityId = query.cityValue;

    if (query.sortBy !== 'all') a.sortBy = query.sortBy;

    return a;
  }, [query.page, query.limit, query.sortBy, query.sortOrder, query.categoryValue, query.cityValue, debouncedQ]);

  const list = useMastersSearchQuery(searchArgs);
  const lRoot: any = list.data;
  const l: any = lRoot?.data ?? lRoot;

  const items: any[] = unwrapList(l?.items ?? l?.rows ?? l?.masters ?? l);
  const total: number = Number(l?.total ?? l?.count ?? l?.meta?.total ?? items.length);

  const canPrev = query.page > 1;
  const totalPages = Math.ceil(total / query.limit);
  const canNext = query.page < totalPages;

  return (
    <Fade in timeout={400}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
        <PageHeader
          title={t('masters.title')}
        subtitle={t('masters.subtitle')}
        actions={
          <Button
            variant="outlined"
            startIcon={<TuneIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />}
            onClick={() =>
              setQuery((s) => ({
                ...s,
                page: 1,
                q: '',
                categoryValue: '',
                cityValue: '',
                sortBy: 'all',
                sortOrder: 'desc',
              }))
            }
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
              },
            }}
          >
            {t('common.reset')}
          </Button>
        }
      />

      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: 2,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.4)' : '0 4px 16px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              boxShadow: isDark 
                ? '0 2px 8px rgba(255, 138, 80, 0.2)' 
                : '0 2px 8px rgba(74, 144, 226, 0.15)',
            }}
          >
            <SearchIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {t('masters.searchAndFilters')}
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, ml: { xs: 5, md: 6.5 } }}>
          {t('masters.searchAndFiltersSubtitle')}
        </Typography>
        {filters.isError ? <ErrorState error={filters.error as any} onRetry={filters.refetch} /> : null}

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label={t('masters.search')}
              placeholder={t('masters.searchPlaceholder')}
              value={query.q}
              onChange={(e) => setQuery((s) => ({ ...s, page: 1, q: e.target.value }))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label={t('masters.category')}
              value={query.categoryValue}
              onChange={(e) => setQuery((s) => ({ ...s, page: 1, categoryValue: e.target.value }))}
              disabled={filters.isLoading}
            >
              <MenuItem value="">{t('common.all')}</MenuItem>
              {categories.map((c: any) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={String(getCategoryValue(c))}>
                  {c.icon ? `${c.icon} ` : ''}
                  {getCategoryLabel(c)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label={t('masters.city')}
              value={query.cityValue}
              onChange={(e) => setQuery((s) => ({ ...s, page: 1, cityValue: e.target.value }))}
              disabled={filters.isLoading}
            >
              <MenuItem value="">{t('common.all')}</MenuItem>
              {cities.map((c: any) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={String(getCityValue(c))}>
                  {getCityLabel(c)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label={t('masters.sortBy')}
              value={query.sortBy}
              onChange={(e) => {
                const nextSortBy = e.target.value as SortBy;
                setQuery((s) => ({
                  ...s,
                  page: 1,
                  sortBy: nextSortBy,
                  sortOrder: defaultSortOrder(nextSortBy), // ✅ ставим sortOrder
                }));
              }}
            >
              <MenuItem value="all">{t('masters.sortDefault')}</MenuItem>
              <MenuItem value="createdAt">{t('masters.sortNewest')}</MenuItem>
              <MenuItem value="rating">{t('masters.sortRating')}</MenuItem>
              <MenuItem value="views">{t('masters.sortViews')}</MenuItem>
              <MenuItem value="leadsCount">{t('masters.sortLeads')}</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Box>

      {/* Recently Viewed */}
      <RecentlyViewed limit={6} />

      {list.isLoading ? (
        <CardsSkeleton count={12} />
      ) : list.isError ? (
        <ErrorState error={list.error as any} onRetry={list.refetch} />
      ) : items.length ? (
        <>
          <Box 
            sx={{ 
              mb: 3,
              p: 2,
              borderRadius: 1.5,
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
            }}
          >
            <Typography 
              variant="body1" 
              sx={{ 
                fontWeight: 600,
                color: isDark ? '#ff8a50' : '#4A90E2',
              }}
            >
              {t('masters.found', { count: total })}
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {items.map((m: any, idx: number) => (
              <Grid key={m.id ?? m.userId ?? m.slug ?? idx} item xs={12} sm={6} md={4} lg={3}>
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

          <Box
            sx={{
              mt: 4,
              mb: 2,
              p: 2.5,
              borderRadius: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={{ xs: 1, sm: 2 }} flexWrap="wrap" useFlexGap>
              <Button 
                variant="outlined"
                disabled={!canPrev || list.isFetching} 
                onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  px: { xs: 2, md: 3 },
                  py: 1,
                  fontWeight: 500,
                  minHeight: 44,
                  transition: 'all 0.2s ease',
                  '&:hover:not(:disabled)': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    transform: 'translateX(-2px)',
                  },
                }}
              >
                {t('common.prev')}
              </Button>
              <Box 
                sx={{ 
                  px: { xs: 2, md: 3 },
                  py: 1,
                  borderRadius: 1,
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.1)' : 'rgba(74, 144, 226, 0.1)',
                  fontWeight: 600,
                  color: isDark ? '#ff8a50' : '#4A90E2',
                  fontSize: { xs: '0.875rem', md: '1rem' },
                }}
              >
                {t('common.page')} {query.page} {totalPages > 0 && t('common.pageOf', { total: totalPages })}
              </Box>
              <Button 
                variant="outlined"
                disabled={!canNext || list.isFetching} 
                onClick={() => setQuery((s) => ({ ...s, page: s.page + 1 }))}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  px: { xs: 2, md: 3 },
                  py: 1,
                  fontWeight: 500,
                  minHeight: 44,
                  transition: 'all 0.2s ease',
                  '&:hover:not(:disabled)': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    transform: 'translateX(2px)',
                  },
                }}
              >
                {t('common.next')}
              </Button>
            </Stack>
          </Box>
        </>
      ) : (
        <EmptyState
          title={t('masters.noMastersFound')}
          description={t('masters.noMastersDescription')}
          actionLabel={t('masters.clearFilters')}
          onAction={() => setQuery((s) => ({ ...s, page: 1, q: '', categoryValue: '', cityValue: '' }))}
          icon="🔎"
        />
      )}
      </Container>
    </Fade>
  );
}
