import { Box, Stack, Typography, Chip, Card, CardContent, Grid, CardMedia } from '@mui/material';
import { useTranslation } from 'react-i18next';
import StarIcon from '@mui/icons-material/Star';
import { useReviewsForMasterQuery } from '@/features/reviews/reviewsApi';
import { mediaUrl } from '@/utils/media';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';

interface ReviewsSectionProps {
  masterId: string;
}

export function ReviewsSection({ masterId }: ReviewsSectionProps) {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const reviews = useReviewsForMasterQuery({ masterId, status: 'VISIBLE' });

  const reviewsList = reviews.data?.data ?? reviews.data ?? [];

  if (reviews.isLoading) {
    return <Typography color="text.secondary">{t('common.loading')}</Typography>;
  }

  if (reviews.isError) {
    return <Typography color="text.secondary">{t('reviews.errorLoading')}</Typography>;
  }

  if (!reviewsList.length) {
    return <Typography color="text.secondary">{t('reviews.noReviewsYet')}</Typography>;
  }

  return (
    <Stack spacing={2}>
      {reviewsList.map((review: any) => (
        <Card key={review.id} variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {review.clientName || t('reviews.client')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <StarIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'warning.main' }}>
                      {review.rating}
                    </Typography>
                  </Box>
                </Stack>
                {review.createdAt && (
                  <Typography variant="caption" color="text.secondary">
                    {formatDateShort(review.createdAt, locale)}
                  </Typography>
                )}
              </Stack>

              {review.reviewCriteria && review.reviewCriteria.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {review.reviewCriteria.map((crit: any) => (
                    <Chip
                      key={crit.id}
                      label={`${t(`reviews.criteria.${crit.criteria}`, crit.criteria)}: ${crit.rating}`}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              )}

              {review.comment && (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {review.comment}
                </Typography>
              )}

              {review.reviewFiles && review.reviewFiles.length > 0 && (
                <Grid container spacing={1}>
                  {review.reviewFiles.map((rf: any) => {
                    const src = mediaUrl(rf.file?.path ?? rf.file?.url);
                    return (
                      <Grid item xs={6} sm={4} md={3} key={rf.id}>
                        <CardMedia
                          component="img"
                          height={100}
                          image={src}
                          alt="Review photo"
                          sx={{ borderRadius: 1, cursor: 'pointer' }}
                          onClick={() => window.open(src, '_blank')}
                        />
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
