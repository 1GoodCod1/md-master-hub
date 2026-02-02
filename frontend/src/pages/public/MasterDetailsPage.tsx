import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Grid } from '@mui/material';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { useMastersByIdQuery } from '@/features/masters/mastersApi';
import { useReviewsForMasterQuery, useReviewsCanCreateQuery } from '@/features/reviews/reviewsApi';
import { selectIsAuthed, selectRole } from '@/features/auth/selectors';
import { useMastersPhotosByIdQuery } from '@/features/masters/masterPhotosApi';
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

export default function MasterDetailsPage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const slugOrId = slug ?? '';
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewsSectionRef = useRef<HTMLDivElement>(null);

  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const isClient = isAuthed && role === 'CLIENT';

  const masterQuery = useMastersByIdQuery(
    { id: slugOrId } as any,
    { skip: !slugOrId, refetchOnFocus: true }
  );
  const galleryQuery = useMastersPhotosByIdQuery({ id: slugOrId, limit: 15 }, { skip: !slugOrId } as any);

  const root: any = masterQuery.data;
  const m: any = root?.data ?? root;
  const masterId = m?.id;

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

  const fullName = [m?.firstName, m?.lastName].filter(Boolean).join(' ').trim();
  const title = fullName || m?.displayName || m?.name || t('masterDetails.masterLabel');
  const photos = Array.isArray(galleryQuery.data?.items) ? galleryQuery.data.items.slice(0, 15) : [];

  return (
    <Box
      sx={{
        animation: 'pageFade 0.4s ease-out',
        '@keyframes pageFade': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      }}
    >
      <MasterProfileHero
        title={title}
        slug={slugOrId}
        avatarUrl={m?.avatarUrl || m?.avatarFile?.path}
        categoryName={m?.category?.name}
        cityName={m?.city?.name}
        rating={m?.rating ?? m?.avgRating}
        isVerified={Boolean(m?.user?.isVerified)}
        isOnline={m?.isOnline}
        lastActivityAt={m?.lastActivityAt}
        isFavorite={favorites.isFavorite}
        onToggleFavorite={favorites.toggleFavorite}
        favoriteLoading={favorites.isLoading}
        favoriteAnimation={favorites.favoriteAnimation}
        isClient={isClient}
        availabilityStatus={availabilityStatus}
        isMasterAvailable={isMasterAvailable}
        currentActiveLeads={currentActiveLeads}
        maxActiveLeads={maxActiveLeads}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <MasterDetailsInfo
            description={m?.description}
            isVerified={Boolean(m?.user?.isVerified)}
            tariff={m?.tariff}
            isVip={m?.vip}
            showContactInfo={false}
            experienceYears={m?.experienceYears}
          />

          <Box sx={{ mt: 3 }}>
            <MasterDetailsGallery
              photos={photos}
              isLoading={galleryQuery.isLoading}
              isError={galleryQuery.isError}
              error={galleryQuery.error}
              onRetry={galleryQuery.refetch}
            />
          </Box>

          {masterId && (
            <Box sx={{ mt: 3 }}>
              <SimilarMasters masterId={masterId} limit={4} />
            </Box>
          )}

          <Box ref={reviewsSectionRef} sx={{ mt: 3 }}>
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
          </Box>
        </Grid>

        <Grid item xs={12} md={5}>
          <Box sx={{ position: { md: 'sticky' }, top: 100 }}>
            <MasterDetailsLeadForm
              isAuthed={isAuthed}
              role={role}
              masterId={masterId}
              fullName={fullName}
              leadSubmission={leadSubmission}
              isMasterAvailable={isMasterAvailable}
              availabilityStatus={availabilityStatus}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
