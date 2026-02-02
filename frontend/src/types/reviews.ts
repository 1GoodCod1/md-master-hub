export const REVIEW_STATUS_OPTIONS = ['PENDING', 'VISIBLE', 'HIDDEN', 'REPORTED'] as const;
export type ReviewStatus = (typeof REVIEW_STATUS_OPTIONS)[number];
export type ReviewFilterStatus = ReviewStatus | 'ALL';

export interface ReviewsSectionProps {
  masterId: string;
  canCreate?: boolean;
}

export interface ReviewDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  reviewId: string | null;
  onStatusChange?: () => void;
}

export interface ReviewsEmptyStateProps {
  onReset?: () => void;
}

export interface ReviewsFiltersProps {
  status: string;
  setStatus: (s: string) => void;
}

export interface StatisticsCardsReviewsProps {
  total: number;
  pending: number;
  visible: number;
  hidden: number;
  reported: number;
}
