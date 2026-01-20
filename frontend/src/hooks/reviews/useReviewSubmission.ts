import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useReviewsCreateMutation } from '@/features/reviews/reviewsApi';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';

export function useReviewSubmission(masterId: string | undefined) {
    const { t } = useTranslation();
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewPhotos, setReviewPhotos] = useState<File[]>([]);

    const [uploadMany] = useFilesUploadManyMutation();
    const [createReview, { isLoading }] = useReviewsCreateMutation();

    const handleCreateReview = async () => {
        if (!masterId) return;

        try {
            let fileIds: string[] = [];
            if (reviewPhotos.length) {
                const up = await uploadMany({ files: reviewPhotos }).unwrap();
                const items = up?.data?.items ?? up?.items ?? [];
                fileIds = items.map((x: any) => x.id).filter(Boolean);
            }

            await createReview({
                masterId,
                rating: reviewRating,
                comment: reviewComment || undefined,
                fileIds: fileIds.length ? fileIds : undefined,
            }).unwrap();

            toast.success(t('reviews.created', { defaultValue: 'Review submitted. Thank you!' }));
            setReviewRating(5);
            setReviewComment('');
            setReviewPhotos([]);
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to submit review' }));
        }
    };

    return {
        reviewRating,
        setReviewRating,
        reviewComment,
        setReviewComment,
        reviewPhotos,
        setReviewPhotos,
        handleCreateReview,
        isLoading,
    };
}
