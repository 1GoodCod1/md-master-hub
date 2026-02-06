import { useTranslation } from 'react-i18next';
import { useReviewsCanCreateQuery } from '@/features/reviews/reviewsApi';
import { Button } from '@/components/ui/button';

interface LeaveReviewButtonProps {
  lead: { master?: { id?: string }; status?: string };
  onOpenModal: (lead: unknown) => void;
  reviewsSubmittedMasterIds: Set<string>;
}

export default function LeaveReviewButton({
  lead,
  onOpenModal,
  reviewsSubmittedMasterIds,
}: LeaveReviewButtonProps) {
  const { t } = useTranslation();
  const masterId = lead?.master?.id;
  const canCreate = useReviewsCanCreateQuery(masterId ?? '', {
    skip: lead?.status !== 'CLOSED' || !masterId,
  });

  if (lead?.status !== 'CLOSED' || !masterId) return null;
  if (reviewsSubmittedMasterIds.has(masterId)) return null;
  if (canCreate.data && !canCreate.data.canCreate) return null;
  if (canCreate.isLoading) return null;

  return (
    <Button
      size="sm"
      onClick={() => onOpenModal(lead)}
      className="bg-primary font-semibold hover:bg-primary/90"
    >
      {t('reviews.leaveReview')}
    </Button>
  );
}
