import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadReviews } from '@/features/socket/socketSlice';
import { useAdminReviewsQuery, useAdminModerateReviewMutation } from '@/features/admin/adminApi';
import { useReviewsUpdateStatusMutation } from '@/features/reviews/reviewsApi';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';
import { REVIEW_STATUS_OPTIONS, type ReviewStatus } from '@/types/reviews';

export const STATUS_OPTIONS = REVIEW_STATUS_OPTIONS;
export type StatusOption = ReviewStatus;

export function useAdminReviews() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selection, setSelection] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<StatusOption>('VISIBLE');
  const [selectedReview, setSelectedReview] = useState<any>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmDesc, setConfirmDesc] = useState<string | undefined>(undefined);
  const actionRef = useRef<null | (() => Promise<void>)>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const recent = useAppSelector((s) => s.socket.recent.reviews);
  const isRecent = useCallback(
    (id: any) => {
      const key = String(id ?? '');
      const ts = (recent as any)?.[key];
      if (!ts) return false;
      return Date.now() - ts < 2 * 60 * 1000;
    },
    [recent],
  );

  useEffect(() => {
    dispatch(clearUnreadReviews());
  }, [dispatch]);

  const q = useAdminReviewsQuery({ page, limit, ...(statusFilter ? { status: statusFilter } : {}) } as any);
  const [updateStatus, upd] = useReviewsUpdateStatusMutation();
  const [moderate, mod] = useAdminModerateReviewMutation();

  // Calculate statistics - handle different data structures
  const responseData = q.data?.data || q.data;
  const allReviews = responseData?.items || responseData?.reviews || (Array.isArray(responseData) ? responseData : []);
  const totalReviews = allReviews.length;
  const pendingReviews = allReviews.filter((r: any) => r.status === 'PENDING').length;
  const visibleReviews = allReviews.filter((r: any) => r.status === 'VISIBLE').length;
  const hiddenReviews = allReviews.filter((r: any) => r.status === 'HIDDEN').length;
  const reportedReviews = allReviews.filter((r: any) => r.status === 'REPORTED').length;

  const reviewsData = {
    items: allReviews,
    meta: responseData?.pagination || responseData?.meta || { total: allReviews.length, page, limit },
  };

  const openConfirm = (title: string, description: string | undefined, action: () => Promise<void>) => {
    setConfirmTitle(title);
    setConfirmDesc(description);
    actionRef.current = action;
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    const act = actionRef.current;
    if (!act) return;
    setConfirmLoading(true);
    try {
      await act();
      setConfirmOpen(false);
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleCloseConfirm = () => {
    setConfirmOpen(false);
    setConfirmTitle('');
    setConfirmDesc(undefined);
    actionRef.current = null;
  };

  const applyBulkStatus = async () => {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Updating ${selection.length} review(s)...`);
    try {
      for (const id of selection) {
        await updateStatus({ id, body: { status: bulkStatus } }).unwrap();
      }
      toast.success('Updated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  };

  const applyBulkModerate = async () => {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Moderating ${selection.length} review(s)...`);
    try {
      for (const id of selection) {
        await moderate({ id } as any).unwrap();
      }
      toast.success('Moderated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  };

  const handleToggleVisibility = async (review: any) => {
    try {
      await updateStatus({
        id: review.id,
        body: { status: review.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE' },
      }).unwrap();
      toast.success(`Review ${review.status === 'VISIBLE' ? 'hidden' : 'made visible'}`);
      setSelectedReview(null);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed');
    }
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Client Name', 'Master', 'Rating', 'Status', 'Comment', 'Created At'];
    const rows = allReviews.map((review: any) => [
      review.id,
      review.clientName || '-',
      review.master ? `${review.master.user?.firstName || ''} ${review.master.user?.lastName || ''}`.trim() : '-',
      review.rating || '0',
      review.status,
      review.comment || '-',
      formatDateTimeString(review.createdAt),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reviews_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Reviews exported to CSV');
  };

  return {
    page,
    setPage,
    limit,
    setLimit,
    statusFilter,
    setStatusFilter,
    selection,
    setSelection,
    bulkStatus,
    setBulkStatus,
    selectedReview,
    setSelectedReview,
    confirmOpen,
    confirmTitle,
    confirmDesc,
    confirmLoading,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
    refetch: q.refetch,
    reviewsData,
    allReviews,
    statistics: {
      totalReviews,
      pendingReviews,
      visibleReviews,
      hiddenReviews,
      reportedReviews,
    },
    isRecent,
    updateStatusLoading: upd.isLoading,
    moderateLoading: mod.isLoading,
    openConfirm,
    handleConfirm,
    handleCloseConfirm,
    applyBulkStatus,
    applyBulkModerate,
    handleToggleVisibility,
    exportToCSV,
  };
}
