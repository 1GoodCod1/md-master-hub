import { useMemo, useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { useMastersFiltersQuery, useMastersSearchQuery } from '@/features/masters/mastersApi';
import { useRecommendationsTrackMutation } from '@/features/recommendations/recommendationsApi';
import { ErrorState } from '@/components/common/States';
import { MasterCard } from '@/components/ui/MasterCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { unwrapList } from '@/utils/data';
import { useDebounce } from '@/hooks/useDebounce';
import { SortBy, SortOrder, defaultSortOrder } from '@/types/sort';
import { RecentlyViewed } from '@/components/home/recommendations/RecentlyViewed';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

function CardSkeleton() {
  return (
    <div className="rounded-xl border-2 border-[#f5f4eb] dark:border-white/[0.08] bg-card p-4 space-y-3 shadow-lg shadow-amber-900/10 dark:shadow-none">
      <Skeleton className="h-14 w-14 rounded-full" />
      <Skeleton className="h-6 w-[70%]" />
      <Skeleton className="h-5 w-[50%]" />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-3.5 w-3.5 rounded" />
        ))}
      </div>
    </div>
  );
}

export default function MastersPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMastersFiltersQuery();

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

  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (query.q.trim()) params.set('q', query.q.trim());
    if (query.sortBy !== 'all') {
      params.set('sortBy', query.sortBy);
      params.set('sortOrder', query.sortOrder);
    }
    if (query.categoryValue) params.set('categoryId', query.categoryValue);
    if (query.cityValue) params.set('cityId', query.cityValue);
    setSearchParams(params, { replace: true });
  }, [query.q, query.sortBy, query.sortOrder, query.categoryValue, query.cityValue, setSearchParams]);

  const debouncedQ = useDebounce(query.q, 400);
  const [track] = useRecommendationsTrackMutation();

  useEffect(() => {
    const searchQuery = debouncedQ.trim() || undefined;
    const categoryId = query.categoryValue || undefined;
    const cityId = query.cityValue || undefined;
    if (searchQuery || categoryId || cityId) {
      track({ action: 'filter', searchQuery, categoryId, cityId }).catch(() => { });
    }
  }, [debouncedQ, query.categoryValue, query.cityValue, track]);

  const fRoot: any = filters.data;
  const f: any = fRoot?.data ?? fRoot;
  const categories = unwrapList(f?.categories);
  const cities = unwrapList(f?.cities);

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
  const getCategoryValue = (c: any) => String(c?.value ?? c?.slug ?? c?.id ?? c?.name ?? '');
  const getCityValue = (c: any) => String(c?.value ?? c?.slug ?? c?.id ?? c?.name ?? '');

  const searchArgs = useMemo(() => {
    const a: any = { page: query.page, limit: query.limit, sortOrder: query.sortOrder };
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

  const resetFilters = () => {
    setQuery((s) => ({
      ...s,
      page: 1,
      q: '',
      categoryValue: '',
      cityValue: '',
      sortBy: 'all',
      sortOrder: 'desc',
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="container max-w-7xl mx-auto py-6 md:py-8 px-4"
    >
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            {t('masters.title')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('masters.subtitle')}</p>
        </div>
        <Button variant="outline" onClick={resetFilters} className="shrink-0 gap-2 border-[#f5f4eb] dark:border-white/10 hover:bg-amber-100/80 dark:hover:bg-amber-500/10 hover:border-[#e8e6dd] dark:hover:border-amber-500/40">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          {t('common.reset')}
        </Button>
      </div>

      {/* Filters card */}
      <Card className="mb-6 border-2 border-[#f5f4eb] dark:border-white/[0.08] shadow-xl shadow-amber-900/20 dark:shadow-none">
        <CardContent className="p-5 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary text-primary-foreground shrink-0">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-foreground">{t('masters.searchAndFilters')}</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4 ml-0 sm:ml-14">
            {t('masters.searchAndFiltersSubtitle')}
          </p>
          {filters.isError ? (
            <ErrorState error={filters.error as any} onRetry={filters.refetch} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2 space-y-2">
                <Label htmlFor="masters-search">{t('masters.search')}</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                  <Input
                    id="masters-search"
                    placeholder={t('masters.searchPlaceholder')}
                    value={query.q}
                    onChange={(e) => setQuery((s) => ({ ...s, page: 1, q: e.target.value }))}
                    className="pl-9 border-[#f5f4eb] dark:border-white/10 bg-secondary/80 focus-visible:border-[#e8e6dd] dark:focus-visible:border-white/20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t('masters.category')}</Label>
                <Select
                  value={query.categoryValue || 'all'}
                  onValueChange={(v) => setQuery((s) => ({ ...s, page: 1, categoryValue: v === 'all' ? '' : v }))}
                  disabled={filters.isLoading}
                >
                  <SelectTrigger className="w-full border-[#f5f4eb] dark:border-white/10 bg-secondary/80 focus:border-[#e8e6dd] dark:focus:border-white/20">
                    <SelectValue placeholder={t('common.all')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common.all')}</SelectItem>
                    {categories.map((c: any) => (
                      <SelectItem key={c.id ?? c.slug ?? c.name} value={getCategoryValue(c)}>
                        {getCategoryLabel(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('masters.city')}</Label>
                <Select
                  value={query.cityValue || 'all'}
                  onValueChange={(v) => setQuery((s) => ({ ...s, page: 1, cityValue: v === 'all' ? '' : v }))}
                  disabled={filters.isLoading}
                >
                  <SelectTrigger className="w-full border-[#f5f4eb] dark:border-white/10 bg-secondary/80 focus:border-[#e8e6dd] dark:focus:border-white/20">
                    <SelectValue placeholder={t('common.all')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common.all')}</SelectItem>
                    {cities.map((c: any) => (
                      <SelectItem key={c.id ?? c.slug ?? c.name} value={getCityValue(c)}>
                        {getCityLabel(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2 lg:col-span-1">
                <Label>{t('masters.sortBy')}</Label>
                <Select
                  value={query.sortBy}
                  onValueChange={(v) => {
                    const nextSortBy = v as SortBy;
                    setQuery((s) => ({
                      ...s,
                      page: 1,
                      sortBy: nextSortBy,
                      sortOrder: defaultSortOrder(nextSortBy),
                    }));
                  }}
                >
                  <SelectTrigger className="w-full border-[#f5f4eb] dark:border-white/10 bg-secondary/80 focus:border-[#e8e6dd] dark:focus:border-white/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('masters.sortDefault')}</SelectItem>
                    <SelectItem value="createdAt">{t('masters.sortNewest')}</SelectItem>
                    <SelectItem value="rating">{t('masters.sortRating')}</SelectItem>
                    <SelectItem value="views">{t('masters.sortViews')}</SelectItem>
                    <SelectItem value="leadsCount">{t('masters.sortLeads')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <RecentlyViewed limit={6} />

      {list.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState error={list.error as any} onRetry={list.refetch} />
      ) : items.length ? (
        <>
          <div className="mb-4 rounded-lg bg-amber-100/80 dark:bg-amber-900/15 px-4 py-2">
            <p className="text-sm font-semibold text-primary">
              {t('masters.found', { count: total })}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((m: any, idx: number) => (
              <ScrollReveal key={m.id ?? m.userId ?? m.slug ?? idx} delay={idx * 0.03} duration={0.4}>
                <MasterCard
                  master={{
                    ...m,
                    displayName: `${m?.user?.firstName || ''} ${m?.user?.lastName || ''}`.trim() || 'Master',
                  }}
                  compact
                />
              </ScrollReveal>
            ))}
          </div>

          <Card className="mt-8 mb-4 border-2 border-[#f5f4eb] dark:border-white/[0.08] shadow-xl shadow-amber-900/20 dark:shadow-none">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Button
                  variant="outline"
                  disabled={!canPrev || list.isFetching}
                  onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
                  className="min-h-11 border-[#f5f4eb] dark:border-white/10 hover:bg-amber-100/80 dark:hover:bg-amber-500/10 hover:border-[#e8e6dd] dark:hover:border-amber-500/40 hover:-translate-x-0.5 transition-transform"
                >
                  {t('common.prev')}
                </Button>
                <span className="px-4 py-2 rounded-md bg-amber-100/80 dark:bg-amber-900/15 font-semibold text-primary text-sm md:text-base">
                  {t('common.page')} {query.page} {totalPages > 0 && t('common.pageOf', { total: totalPages })}
                </span>
                <Button
                  variant="outline"
                  disabled={!canNext || list.isFetching}
                  onClick={() => setQuery((s) => ({ ...s, page: s.page + 1 }))}
                  className="min-h-11 border-[#f5f4eb] dark:border-white/10 hover:bg-amber-100/80 dark:hover:bg-amber-500/10 hover:border-[#e8e6dd] dark:hover:border-amber-500/40 hover:translate-x-0.5 transition-transform"
                >
                  {t('common.next')}
                </Button>
              </div>
            </CardContent>
          </Card>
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
    </motion.div>
  );
}
