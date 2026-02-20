import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppSelector } from '@/app/hooks';
import { useMastersByIdQuery } from '@/features/masters/mastersApi';
import { useReviewsForMasterQuery, useReviewsCanCreateQuery } from '@/features/reviews/reviewsApi';
import { selectIsAuthed, selectRole } from '@/features/auth/selectors';
import { useMastersPhotosByIdQuery } from '@/features/masters/masterPhotosApi';
import { useLeadsActiveToMasterQuery } from '@/features/leads/leadsApi';
import { useMasterFavorites } from '@/hooks/masters/useMasterFavorites';
import { useReviewSubmission } from '@/hooks/reviews/useReviewSubmission';
import { useLeadSubmission } from '@/hooks/leads/useLeadSubmission';
import { ErrorState } from '@/components/common/States';
import { DetailSkeleton } from '@/components/common/Skeletons';
import { MasterProfileHero } from '@/components/masters/MasterProfileHero';
import { MasterDetailsInfo } from '@/components/masters/MasterDetailsInfo';
import { MasterDetailsGallery } from '@/components/masters/MasterDetailsGallery';
import { MasterDetailsReviews } from '@/components/masters/MasterDetailsReviews';
import { MasterDetailsLeadForm } from '@/components/masters/MasterDetailsLeadForm';
import { SimilarMasters } from '@/components/home/recommendations/SimilarMasters';
import { getTranslatedCityName, getTranslatedCategoryName } from '@/utils/translateCityCategory';

export default function MasterDetailsPage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const slugOrId = slug ?? '';
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewsSectionRef = useRef<HTMLDivElement>(null);

  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const me = useAppSelector((s) => s.auth.me);
  const isClient = isAuthed && role === 'CLIENT';

  const masterQuery = useMastersByIdQuery(
    { id: slugOrId } as any,
    { skip: !slugOrId, refetchOnFocus: true }
  );
  const galleryQuery = useMastersPhotosByIdQuery({ id: slugOrId, limit: 15 }, { skip: !slugOrId } as any);

  const root: any = masterQuery.data;
  const m: any = root?.data ?? root;
  const masterId = m?.id;
  const currentUserMasterId = me?.masterProfile?.id ?? (me as any)?.master?.id;
  const isOwnProfile = Boolean(isAuthed && masterId && currentUserMasterId === masterId);

  const availabilityStatus = m?.availabilityStatus || 'AVAILABLE';
  const currentActiveLeads = m?.currentActiveLeads || 0;
  const maxActiveLeads = m?.maxActiveLeads || 5;
  const isMasterAvailable = availabilityStatus === 'AVAILABLE' && currentActiveLeads < maxActiveLeads;

  const reviewsQuery = useReviewsForMasterQuery(
    { masterId, status: 'VISIBLE' },
    { skip: !masterId }
  );
  const canCreateReviewQuery = useReviewsCanCreateQuery(masterId, { skip: !isClient || !masterId });

  const favorites = useMasterFavorites(masterId, isClient);
  const reviewSubmission = useReviewSubmission(masterId);
  const leadSubmission = useLeadSubmission(masterId, isAuthed, role);

  const { data: activeLeadData } = useLeadsActiveToMasterQuery(
    { masterId: masterId ?? '', userId: me?.id },
    { skip: !isClient || !masterId || !me?.id },
  );
  const rawActiveLead = activeLeadData?.data ?? activeLeadData;
  const hasActiveLead = Boolean(
    rawActiveLead && typeof rawActiveLead === 'object' && rawActiveLead !== null && 'id' in rawActiveLead,
  );

  useEffect(() => {
    if (searchParams.get('review') !== '1' || !masterId) return;
    if (isClient && canCreateReviewQuery.isLoading) return;
    const timer = setTimeout(() => {
      reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const next = new URLSearchParams(searchParams);
      next.delete('review');
      setSearchParams(next, { replace: true });
    }, 200);
    return () => clearTimeout(timer);
  }, [searchParams, masterId, isClient, canCreateReviewQuery.isLoading, setSearchParams]);

  if (!slugOrId) return <ErrorState error={{ message: t('masterDetails.invalidId') } as any} onRetry={() => {}} />;
  if (masterQuery.isError) return <ErrorState error={masterQuery.error as any} onRetry={masterQuery.refetch} />;

  const hasCachedData = masterQuery.data && !masterQuery.isLoading;
  const isLoadingWithoutCache = masterQuery.isLoading && !hasCachedData;
  if (isLoadingWithoutCache) return <DetailSkeleton />;
  if (!m) return <ErrorState error={{ message: t('masterDetails.notFound') } as any} onRetry={masterQuery.refetch} />;

  const fullName = [m?.user?.firstName, m?.user?.lastName].filter(Boolean).join(' ').trim();
  const title = fullName || m?.displayName || m?.name || t('masterDetails.masterLabel');
  const photos = Array.isArray(galleryQuery.data?.items) ? galleryQuery.data.items.slice(0, 15) : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <MasterProfileHero
        title={title}
        avatarUrl={m?.avatarUrl || m?.avatarFile?.path}
        categoryName={m?.category ? getTranslatedCategoryName(t, m.category) : undefined}
        cityName={m?.city ? getTranslatedCityName(t, m.city) : undefined}
        rating={m?.rating ?? m?.avgRating}
        isVerified={Boolean(m?.user?.isVerified)}
        isOnline={m?.isOnline}
        lastActivityAt={m?.lastActivityAt}
        services={m?.services}
        isFavorite={favorites.isFavorite}
        onToggleFavorite={favorites.toggleFavorite}
        favoriteLoading={favorites.isLoading}
        favoriteAnimation={favorites.favoriteAnimation}
        isClient={isClient}
        isOwnProfile={isOwnProfile}
        hasActiveLead={hasActiveLead}
        availabilityStatus={availabilityStatus}
        isMasterAvailable={isMasterAvailable}
        currentActiveLeads={currentActiveLeads}
        maxActiveLeads={maxActiveLeads}
      />

      <div className="container max-w-7xl mx-auto px-4 py-4 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          <div className="md:col-span-7 space-y-6">
            <MasterDetailsInfo
              description={m?.description}
              isVerified={Boolean(m?.user?.isVerified)}
              tariff={m?.tariff}
              isVip={m?.vip}
              showContactInfo={false}
              experienceYears={m?.experienceYears}
            />

            <MasterDetailsGallery
              photos={photos}
              isLoading={galleryQuery.isLoading}
              isError={galleryQuery.isError}
              error={galleryQuery.error}
              onRetry={galleryQuery.refetch}
            />

            {masterId && (
              <SimilarMasters masterId={masterId} limit={4} />
            )}

            <div ref={reviewsSectionRef}>
              <MasterDetailsReviews
                reviews={reviewsQuery.data?.data ?? reviewsQuery.data ?? []}
                isLoading={reviewsQuery.isLoading}
                isError={reviewsQuery.isError}
                error={reviewsQuery.error}
                onRetry={reviewsQuery.refetch}
                isClient={isClient}
                canCreateReview={canCreateReviewQuery.data}
                reviewSubmission={reviewSubmission}
              />
            </div>
          </div>

          <div id="lead-form" className="md:col-span-5">
            <div className="md:sticky md:top-24">
              <MasterDetailsLeadForm
                isAuthed={isAuthed}
                role={role}
                masterId={masterId}
                fullName={fullName}
                leadSubmission={leadSubmission}
                isMasterAvailable={isMasterAvailable}
                availabilityStatus={availabilityStatus}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
