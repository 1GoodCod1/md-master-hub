import { Container, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { useClientLeads } from '@/hooks/client/leads/useClientLeads';
import { useReviewModal } from '@/hooks/client/leads/useReviewModal';
import LeadsStatusFilter from '@/components/client/leads/LeadsStatusFilter';
import LeadsEmptyState from '@/components/client/leads/LeadsEmptyState';
import LeadCard from '@/components/client/leads/LeadCard';
import ReviewModal from '@/components/client/leads/ReviewModal';

export default function ClientLeadsPage() {
  const { t } = useTranslation();
  const { items, status, setStatus, isLoading, isError, error, refetch } = useClientLeads();
  const {
    isOpen: isReviewModalOpen,
    masterName,
    rating,
    comment,
    photos,
    submittedMasterIds,
    isLoading: isReviewSubmitting,
    openModal: openReviewModal,
    closeModal: closeReviewModal,
    submitReview,
    setRating,
    setComment,
    setPhotos,
  } = useReviewModal();

  if (isLoading) return <CardsSkeleton count={5} />;
  if (isError) return <ErrorState error={error as any} onRetry={refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.myLeads')}
        subtitle={t('clientDashboard.leadsSubtitle', { defaultValue: 'View and manage your leads sent to masters' })}
      />

      <LeadsStatusFilter status={status} onChange={setStatus} />

      {items.length === 0 ? (
        <LeadsEmptyState />
      ) : (
        <Grid container spacing={3}>
          {items.map((lead: any) => (
            <Grid item xs={12} key={lead.id}>
              <LeadCard
                lead={lead}
                onOpenReviewModal={openReviewModal}
                reviewsSubmittedMasterIds={submittedMasterIds}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <ReviewModal
        isOpen={isReviewModalOpen}
        masterName={masterName}
        rating={rating}
        comment={comment}
        photos={photos}
        isLoading={isReviewSubmitting}
        onClose={closeReviewModal}
        onRatingChange={setRating}
        onCommentChange={setComment}
        onPhotosChange={setPhotos}
        onSubmit={submitReview}
      />
    </Container>
  );
}
