import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp } from 'lucide-react';
import { useRecommendationsPersonalizedQuery } from '@/features/recommendations/recommendationsApi';
import { MasterCard } from '@/components/ui/MasterCard';
import { CardsSkeleton } from '@/components/common/Skeletons';

interface RecommendedMastersProps {
  limit?: number;
  title?: string;
  showReasons?: boolean;
}

export const RecommendedMasters: React.FC<RecommendedMastersProps> = ({
  limit = 6,
  title,
  showReasons = true,
}) => {
  const { t } = useTranslation();
  const { data, isLoading } = useRecommendationsPersonalizedQuery({ limit });
  const sectionTitle = title ?? t('home.recommendedForYou');

  const masters = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  return (
    <section className="mb-10 md:mb-16">
      <div className="-ml-1 mb-6">
        <div className="mb-2 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md dark:bg-orange-500 dark:text-white">
            <TrendingUp className="h-6 w-6 shrink-0" strokeWidth={2} />
          </span>
          <h2 className="text-2xl font-semibold text-foreground md:text-[1.75rem]">
            {sectionTitle}
          </h2>
        </div>
        <p className="ml-14 text-muted-foreground">
          {t('home.recommendedSubtitle')}
        </p>
      </div>

      {isLoading ? (
        <CardsSkeleton count={4} />
      ) : !masters?.length ? null : (
        <div className="grid grid-cols-12 gap-6">
          {masters.slice(0, 4).map((m: any) => (
            <div
              key={m.id}
              className="col-span-12 sm:col-span-6 md:col-span-3"
            >
              <MasterCard
                master={{
                  ...m,
                  displayName:
                    `${m?.user?.firstName || ''} ${m?.user?.lastName || ''}`.trim() ||
                    t('common.masterCard.masterNameFallback'),
                }}
                compact
                reasons={showReasons ? m.reasons : undefined}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
