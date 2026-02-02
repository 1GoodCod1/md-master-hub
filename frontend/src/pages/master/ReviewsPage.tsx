import { useEffect, useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  Paper,
  Box,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '@/app/hooks';
import { clearUnreadReviews } from '@/features/socket/socketSlice';
import { useReviewsMyQuery } from '@/features/reviews/reviewsApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import { unwrapList } from '@/utils/unwrapList';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import {
  REVIEW_STATUS_OPTIONS,
  type ReviewFilterStatus,
} from '@/types/reviews';
import type { SortOrderNewestOldest } from '@/types/ui';

export default function ReviewsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const dispatch = useAppDispatch();
  const [statusFilter, setStatusFilter] = useState<ReviewFilterStatus>('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrderNewestOldest>('newest');
  
  const q = useReviewsMyQuery();

  useEffect(() => {
    dispatch(clearUnreadReviews());
  }, [dispatch]);

  const allItems = unwrapList(q.data);
  
  const filteredAndSortedItems = useMemo(() => {
    // Фильтрация по статусу
    let filtered = allItems;
    if (statusFilter !== 'ALL') {
      filtered = allItems.filter((r: any) => r.status === statusFilter);
    }
    
    // Сортировка по дате
    const sorted = [...filtered].sort((a: any, b: any) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      
      if (sortOrder === 'newest') {
        return dateB - dateA; // Новые сначала
      } else {
        return dateA - dateB; // Старые сначала
      }
    });
    
    return sorted;
  }, [allItems, statusFilter, sortOrder]);

  if (q.isLoading) return <LoadingState label={t('reviews.loading')} />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader 
        title={t('reviews.title')} 
        subtitle={t('reviews.subtitle')} 
      />
      
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterListIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {t('reviews.myReviews')}
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('reviews.status')}</InputLabel>
              <Select 
                label={t('reviews.status')} 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value as ReviewFilterStatus)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="ALL">{t('common.all')}</MenuItem>
                {REVIEW_STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {t(`reviews.${s.toLowerCase()}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('reviews.sortBy')}</InputLabel>
              <Select 
                label={t('reviews.sortBy')} 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value as SortOrderNewestOldest)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="newest">{t('reviews.newest')}</MenuItem>
                <MenuItem value="oldest">{t('reviews.oldest')}</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        {/* Content Section */}
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {!filteredAndSortedItems.length ? (
            <EmptyState 
              title={t('reviews.noReviewsYet')} 
              description={t('reviews.noReviewsDescription')} 
            />
          ) : (
            <Stack spacing={2.5}>
              {filteredAndSortedItems.map((review: any) => (
                <Card
                  key={review.id}
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                      {/* Header Row */}
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                      >
                        <Stack spacing={1.5} sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                            <PersonIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.7 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {review?.clientName?.trim() ||
                                (review?.client && [review.client.firstName, review.client.lastName].filter(Boolean).join(' ').trim()) ||
                                t('reviews.client')}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <StarIcon sx={{ fontSize: 20, color: 'warning.main' }} />
                              <Typography variant="h6" sx={{ fontWeight: 700, color: 'warning.main' }}>
                                {review?.rating ?? '—'}
                              </Typography>
                            </Box>
                          </Box>
                          
                          {review?.createdAt && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                              <Typography variant="body2" color="text.secondary">
                                {formatDateTimeString(review.createdAt, locale)}
                              </Typography>
                            </Box>
                          )}
                        </Stack>

                        <StatusChip kind="review" value={review?.status} />
                      </Stack>

                      {/* Review Criteria */}
                      {review?.reviewCriteria && review.reviewCriteria.length > 0 && (
                        <>
                          <Divider sx={{ my: 0.5 }} />
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: 'text.secondary' }}>
                              {t('reviews.detailedRatings')}
                            </Typography>
                            <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ gap: 1.5 }}>
                              {review.reviewCriteria.map((crit: any) => (
                                <Box
                                  key={crit.id}
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    px: 2,
                                    py: 1,
                                    borderRadius: 2,
                                    backgroundColor: 'action.hover',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                  }}
                                >
                                  <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                                    {t(`reviews.criteria.${crit.criteria}`)}
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'warning.main' }}>
                                      {crit.rating}
                                    </Typography>
                                  </Box>
                                </Box>
                              ))}
                            </Stack>
                          </Box>
                        </>
                      )}

                      {/* Comment */}
                      {review?.comment ? (
                        <>
                          <Divider sx={{ my: 0.5 }} />
                          <Box
                            sx={{
                              p: 2.5,
                              borderRadius: 2,
                              backgroundColor: 'action.hover',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <Typography variant="body1" sx={{ fontWeight: 500, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                              {review.comment}
                            </Typography>
                          </Box>
                        </>
                      ) : null}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      </Paper>
    </Container>
  );
}
