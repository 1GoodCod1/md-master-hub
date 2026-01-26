import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useReviewsCanCreateQuery } from '@/features/reviews/reviewsApi';

interface LeaveReviewButtonProps {
  lead: any;
  onOpenModal: (lead: any) => void;
  reviewsSubmittedMasterIds: Set<string>;
  isDark: boolean;
}

export default function LeaveReviewButton({
  lead,
  onOpenModal,
  reviewsSubmittedMasterIds,
  isDark,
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
      onClick={() => onOpenModal(lead)}
      variant="contained"
      size="small"
      sx={{
        bgcolor: isDark ? '#ff8a50' : '#4A90E2',
        fontWeight: 600,
        '&:hover': { bgcolor: isDark ? '#ff9d6b' : '#357ABD' },
      }}
    >
      {t('reviews.leaveReview', { defaultValue: 'Leave review' })}
    </Button>
  );
}
