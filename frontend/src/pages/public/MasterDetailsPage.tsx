import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Grid, Paper, Stack } from '@mui/material';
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
import { MasterDetailsHeader } from '@/components/masters/MasterDetailsHeader';
import { MasterDetailsInfo } from '@/components/masters/MasterDetailsInfo';
import { MasterDetailsGallery } from '@/components/masters/MasterDetailsGallery';
import { MasterDetailsReviews } from '@/components/masters/MasterDetailsReviews';
import { MasterDetailsLeadForm } from '@/components/masters/MasterDetailsLeadForm';
import { SimilarMasters } from '@/components/home/recommendations/SimilarMasters';
// import { PremiumLeadPayment } from '@/components/leads/PremiumLeadPayment'; // PREMIUM LEAD: commented out
import { OnlineStatusBadge } from '@/components/ui/OnlineStatusBadge';

export default function MasterDetailsPage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const slugOrId = slug ?? '';
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewsSectionRef = useRef<HTMLDivElement>(null);

  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const isClient = isAuthed && role === 'CLIENT';

  // const [showPremium, setShowPremium] = useState(false); // PREMIUM LEAD: commented out

  // Data Queries
  const masterQuery = useMastersByIdQuery({ id: slugOrId } as any, { skip: !slugOrId });
  const galleryQuery = useMastersPhotosByIdQuery({ id: slugOrId, limit: 15 }, { skip: !slugOrId } as any);

  const root: any = masterQuery.data;
  const m: any = root?.data ?? root;
  const masterId = m?.id;
  
  // Availability info
  const availabilityStatus = m?.availabilityStatus || 'AVAILABLE';
  const currentActiveLeads = m?.currentActiveLeads || 0;
  const maxActiveLeads = m?.maxActiveLeads || 5;
  const isMasterAvailable = availabilityStatus === 'AVAILABLE' && currentActiveLeads < maxActiveLeads;

  const reviewsQuery = useReviewsForMasterQuery(
    { masterId, status: 'VISIBLE' },
    { skip: !masterId }
  );
  const canCreateReviewQuery = useReviewsCanCreateQuery(masterId, { skip: !isClient || !masterId });

  // Custom Hooks for logic
  const favorites = useMasterFavorites(masterId, isClient);
  const reviewSubmission = useReviewSubmission(masterId);
  const leadSubmission = useLeadSubmission(masterId, isAuthed, role);

  // Sync scroll to reviews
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

  if (!slugOrId) return <ErrorState error={{ message: t('masterDetails.invalidId') } as any} onRetry={() => { }} />;
  if (masterQuery.isError) return <ErrorState error={masterQuery.error as any} onRetry={masterQuery.refetch} />;

  const hasCachedData = masterQuery.data && !masterQuery.isLoading;
  const isLoadingWithoutCache = masterQuery.isLoading && !hasCachedData;
  if (isLoadingWithoutCache) return <DetailSkeleton />;
  if (!m) return <ErrorState error={{ message: t('masterDetails.notFound') } as any} onRetry={masterQuery.refetch} />;

  const fullName = [m?.firstName, m?.lastName].filter(Boolean).join(' ').trim();
  const title = fullName || m?.displayName || m?.name || t('masterDetails.masterLabel');
  const subtitle = `${m?.category?.name ?? ''}${m?.city?.name ? ' • ' + m.city.name : ''}`;
  const photos = Array.isArray(galleryQuery.data?.items) ? galleryQuery.data.items.slice(0, 15) : [];

  return (
    <Box
      sx={{
        animation: 'fadeInSlideUp 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        '@keyframes fadeInSlideUp': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <MasterDetailsHeader
        title={title}
        subtitle={subtitle}
        slug={slugOrId}
        isFavorite={favorites.isFavorite}
        onToggleFavorite={favorites.toggleFavorite}
        favoriteLoading={favorites.isLoading}
        favoriteAnimation={favorites.favoriteAnimation}
        isClient={isClient}
      />

      {/* Online Status Banner */}
      {(m?.isOnline || m?.lastActivityAt) && (
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <OnlineStatusBadge
              isOnline={m?.isOnline}
              lastActivityAt={m?.lastActivityAt}
              variant="text"
              size="medium"
              showLabel={true}
            />
          </Stack>
        </Paper>
      )}

      {/* Availability Status Banner */}
      {availabilityStatus !== 'AVAILABLE' && (
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            border: '2px solid',
            borderColor: availabilityStatus === 'BUSY' ? 'warning.main' : 'error.main',
            bgcolor: availabilityStatus === 'BUSY' 
              ? 'rgba(237, 108, 2, 0.08)' 
              : 'rgba(211, 47, 47, 0.08)',
          }}
        >
          <Stack spacing={1}>
            <Typography variant="body1" fontWeight={600} color={availabilityStatus === 'BUSY' ? 'warning.main' : 'error.main'}>
              {availabilityStatus === 'BUSY' 
                ? t('masterDetails.masterIsBusy', 'Master is currently busy')
                : t('masterDetails.masterIsOffline', 'Master is currently offline')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('masterDetails.unavailableDescription', 'This master cannot accept new leads at the moment. You can subscribe to get notified when they become available.')}
            </Typography>
          </Stack>
        </Paper>
      )}

      {!isMasterAvailable && availabilityStatus === 'AVAILABLE' && (
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            border: '2px solid',
            borderColor: 'warning.main',
            bgcolor: 'rgba(237, 108, 2, 0.08)',
          }}
        >
          <Stack spacing={1}>
            <Typography variant="body1" fontWeight={600} color="warning.main">
              {t('masterDetails.leadsLimitReached', 'Maximum leads reached')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('masterDetails.leadsLimitDescription', `Master has reached the maximum number of active leads (${currentActiveLeads}/${maxActiveLeads}). Subscribe to get notified when space becomes available.`)}
            </Typography>
          </Stack>
        </Paper>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <MasterDetailsInfo
            description={m?.description}
            isVerified={Boolean(m?.user?.isVerified)}
            tariff={m?.tariff}
            isVip={m?.vip}
            showContactInfo={false}
            experienceYears={m?.experienceYears}
          />

          <Box sx={{ mt: 2 }}>
            <MasterDetailsGallery
              photos={photos}
              isLoading={galleryQuery.isLoading}
              isError={galleryQuery.isError}
              error={galleryQuery.error}
              onRetry={galleryQuery.refetch}
            />
          </Box>

          {masterId && (
            <Box sx={{ mt: 2 }}>
              <SimilarMasters masterId={masterId} limit={4} />
            </Box>
          )}

          <Box ref={reviewsSectionRef} sx={{ mt: 2 }}>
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
          <MasterDetailsLeadForm
            isAuthed={isAuthed}
            role={role}
            masterId={masterId}
            fullName={fullName}
            leadSubmission={leadSubmission}
            isMasterAvailable={isMasterAvailable}
            availabilityStatus={availabilityStatus}
            /* onShowPremium={() => setShowPremium(true)} */ // PREMIUM LEAD: commented out
          />
        </Grid>
      </Grid>

      {/* PREMIUM LEAD: commented out
      {masterId && (
        <PremiumLeadPayment
          open={showPremium}
          onClose={() => setShowPremium(false)}
          masterId={masterId}
          masterName={fullName}
          onSuccess={(sessionId) => {
            leadSubmission.setPremiumSessionId(sessionId);
            setShowPremium(false);
          }}
        />
      )}
      */}
    </Box>
  );
}
