export const LEAD_STATUS_OPTIONS = ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'] as const;
export type LeadStatus = (typeof LEAD_STATUS_OPTIONS)[number];
export type LeadFilterStatus = LeadStatus | 'ALL';

export interface LeadCardProps {
  lead: any;
  onOpenReviewModal: (lead: any) => void;
  reviewsSubmittedMasterIds: Set<string>;
}

export interface LeadDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  leadId: string | null;
  onStatusChange?: () => void;
}

export interface LeadsStatusFilterProps {
  value: LeadFilterStatus;
  onChange: (value: LeadFilterStatus) => void;
}

export interface LeaveReviewButtonProps {
  lead: unknown;
}

export interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  lead: unknown | null;
  onSuccess?: () => void;
}

export interface LeadsEmptyStateProps {
  onReset?: () => void;
}

export interface LeadsFiltersProps {
  status: string;
  setStatus: (s: string) => void;
  dateFrom: string;
  setDateFrom: (s: string) => void;
  dateTo: string;
  setDateTo: (s: string) => void;
}

export interface BulkActionsLeadsProps {
  selection: string[];
  onBulkStatus: (status: LeadStatus) => void;
  onClearSelection: () => void;
}

export interface StatisticsCardsLeadsProps {
  total: number;
  newCount: number;
  inProgressCount: number;
  closedCount: number;
  premiumCount?: number;
}
