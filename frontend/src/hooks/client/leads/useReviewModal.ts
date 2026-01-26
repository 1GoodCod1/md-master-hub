import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useReviewsCreateMutation } from '@/features/reviews/reviewsApi';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';

type ReviewModalMaster = { id: string; firstName?: string; lastName?: string } | null;

export function useReviewModal() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [master, setMaster] = useState<ReviewModalMaster>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [submittedMasterIds, setSubmittedMasterIds] = useState<Set<string>>(() => new Set());

  const [createReview, createReviewState] = useReviewsCreateMutation();
  const [uploadMany] = useFilesUploadManyMutation();

  const masterName = master
    ? [master.firstName, master.lastName].filter(Boolean).join(' ').trim() || 'Master'
    : '';

  const openModal = (masterData: ReviewModalMaster | any) => {
    // Support both direct master object and lead object with master property
    const master = masterData?.master || masterData;
    if (!master?.id) return;
    setMaster({ id: master.id, firstName: master.firstName, lastName: master.lastName });
    setRating(5);
    setComment('');
    setPhotos([]);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setMaster(null);
    setRating(5);
    setComment('');
    setPhotos([]);
  };

  const submitReview = async () => {
    if (!master?.id) return;

    let fileIds: string[] = [];
    if (photos.length) {
      try {
        const uploadResult = await uploadMany({ files: photos }).unwrap();
        const items = uploadResult?.data?.items ?? uploadResult?.items ?? [];
        fileIds = items.map((x: any) => x.id).filter(Boolean);
      } catch (e: any) {
        toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to upload photos' }));
        return;
      }
    }

    try {
      await createReview({
        masterId: master.id,
        rating,
        comment: comment || undefined,
        fileIds: fileIds.length ? fileIds : undefined,
      }).unwrap();
      setSubmittedMasterIds((s) => new Set(s).add(master.id));
      toast.success(t('reviews.created', { defaultValue: 'Review submitted. Thank you!' }));
      closeModal();
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to submit review' }));
    }
  };

  return {
    isOpen,
    master,
    masterName,
    rating,
    setRating,
    comment,
    setComment,
    photos,
    setPhotos,
    submittedMasterIds,
    isLoading: createReviewState.isLoading,
    openModal,
    closeModal,
    submitReview,
  };
}
