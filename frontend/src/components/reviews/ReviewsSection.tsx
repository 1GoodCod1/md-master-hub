import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { useReviewsForMasterQuery } from '@/features/reviews/reviewsApi';
import { mediaUrl } from '@/utils/media';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ReviewItem {
  id: string;
  clientName?: string;
  rating?: number;
  createdAt?: string;
  reviewCriteria?: { id: string; criteria: string; rating: number }[];
  comment?: string;
  reviewFiles?: { id: string; file?: { path?: string; url?: string } }[];
}

interface ReviewsSectionProps {
  masterId: string;
}

export function ReviewsSection({ masterId }: ReviewsSectionProps) {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const reviews = useReviewsForMasterQuery({ masterId, status: 'VISIBLE' });

  const reviewsList: ReviewItem[] = (reviews.data as { data?: ReviewItem[] })?.data ?? (reviews.data as ReviewItem[]) ?? [];

  if (reviews.isLoading) {
    return <p className="text-muted-foreground">{t('common.loading')}</p>;
  }

  if (reviews.isError) {
    return <p className="text-muted-foreground">{t('reviews.errorLoading')}</p>;
  }

  if (!reviewsList.length) {
    return <p className="text-muted-foreground">{t('reviews.noReviewsYet')}</p>;
  }

  return (
    <div className="space-y-4">
      {reviewsList.map((review) => (
        <Card key={review.id} className="border-border">
          <CardContent className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{review.clientName || t('reviews.client')}</span>
                <div className="flex items-center gap-0.5">
                  <Star className="size-4 fill-amber-400 text-amber-500" />
                  <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                    {review.rating}
                  </span>
                </div>
              </div>
              {review.createdAt && (
                <span className="text-xs text-muted-foreground">
                  {formatDateShort(review.createdAt, locale)}
                </span>
              )}
            </div>

            {review.reviewCriteria && review.reviewCriteria.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {review.reviewCriteria.map((crit) => (
                  <Badge key={crit.id} variant="outline" className="text-xs font-normal">
                    {t(`reviews.criteria.${crit.criteria}`, crit.criteria)}: {crit.rating}
                  </Badge>
                ))}
              </div>
            )}

            {review.comment && (
              <p className="whitespace-pre-wrap text-sm">{review.comment}</p>
            )}

            {review.reviewFiles && review.reviewFiles.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {review.reviewFiles.map((rf) => {
                  const src = mediaUrl(rf.file?.path ?? rf.file?.url ?? '');
                  return (
                    <button
                      key={rf.id}
                      type="button"
                      className="overflow-hidden rounded-md border border-border transition-opacity hover:opacity-90"
                      onClick={() => window.open(src, '_blank')}
                    >
                      <img src={src} alt="Review photo" className="h-24 w-full object-cover" />
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
