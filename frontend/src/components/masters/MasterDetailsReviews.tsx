import { Alert, Box, Button, Card, CardContent, CardMedia, Chip, Grid, IconButton, Stack, TextField, Typography, useTheme } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import RateReviewIcon from '@mui/icons-material/RateReview';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/common/States';
import { mediaUrl } from '@/utils/media';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';

interface MasterDetailsReviewsProps {
    reviews: any[];
    isLoading: boolean;
    isError: boolean;
    error: any;
    onRetry: () => void;
    isClient: boolean;
    canCreateReview: any;
    reviewSubmission: any;
}

export const MasterDetailsReviews = ({
    reviews,
    isLoading,
    isError,
    error,
    onRetry,
    isClient,
    canCreateReview,
    reviewSubmission,
}: MasterDetailsReviewsProps) => {
    const { t, i18n } = useTranslation();
    const locale = getLocaleFromLanguage(i18n.language);
    const theme = useTheme();
    const accent = theme.palette.primary.main;

    const {
        reviewRating,
        setReviewRating,
        reviewComment,
        setReviewComment,
        reviewPhotos,
        setReviewPhotos,
        handleCreateReview,
        isLoading: isSubmitting,
    } = reviewSubmission;

    return (
        <SectionCard
            title={t('masterDetails.reviews')}
            subtitle={t('masterDetails.reviewsSubtitle')}
            icon={<RateReviewIcon sx={{ fontSize: 20 }} />}
        >
            <Stack spacing={2}>
                {isClient && canCreateReview && (
                    <>
                        {canCreateReview.canCreate && (
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'rgba(13, 148, 136, 0.25)',
                                    bgcolor: 'rgba(13, 148, 136, 0.04)',
                                }}
                            >
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                                    {t('reviews.leaveReview')}
                                </Typography>
                                <Stack spacing={1.5}>
                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                        {[1, 2, 3, 4, 5].map((v) => (
                                            <IconButton
                                                key={v}
                                                size="small"
                                                onClick={() => setReviewRating(v)}
                                                sx={{ p: 0.25 }}
                                            >
                                                <StarIcon
                                                    sx={{
                                                        fontSize: 28,
                                                        color: v <= reviewRating ? 'warning.main' : 'action.disabled',
                                                    }}
                                                />
                                            </IconButton>
                                        ))}
                                    </Stack>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        multiline
                                        minRows={2}
                                        placeholder={t('reviews.commentPlaceholder')}
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                '&:hover fieldset': { borderColor: accent },
                                                '&.Mui-focused fieldset': { borderColor: accent },
                                            },
                                        }}
                                    />
                                    <Box>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            component="label"
                                            startIcon={<AttachFileIcon />}
                                            disabled={reviewPhotos.length >= 5}
                                            sx={{
                                                borderColor: 'divider',
                                                color: 'text.secondary',
                                                borderRadius: 2,
                                                '&:hover': { borderColor: accent, bgcolor: 'rgba(13,148,136,0.06)' },
                                            }}
                                        >
                                            {t('reviews.addPhotos')} ({reviewPhotos.length}/5)
                                            <input
                                                hidden
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={(e) => {
                                                    const list = Array.from(e.target.files ?? []);
                                                    const left = 5 - reviewPhotos.length;
                                                    if (left <= 0) return;
                                                    setReviewPhotos((p: any) => [...p, ...list.slice(0, left)]);
                                                    e.target.value = '';
                                                }}
                                            />
                                        </Button>
                                        {reviewPhotos.length > 0 && (
                                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                                                {reviewPhotos.map((f: any, i: number) => (
                                                    <Box
                                                        key={i}
                                                        sx={{
                                                            width: 48,
                                                            height: 48,
                                                            borderRadius: 1,
                                                            overflow: 'hidden',
                                                            position: 'relative',
                                                            border: '1px solid',
                                                            borderColor: 'divider',
                                                        }}
                                                    >
                                                        <CardMedia
                                                            component="img"
                                                            image={URL.createObjectURL(f)}
                                                            alt=""
                                                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        />
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setReviewPhotos((p: any) => p.filter((_: any, j: number) => j !== i))}
                                                            sx={{
                                                                position: 'absolute',
                                                                top: 0,
                                                                right: 0,
                                                                bgcolor: 'rgba(0,0,0,0.5)',
                                                                color: '#fff',
                                                                width: 20,
                                                                height: 20,
                                                                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                                                            }}
                                                        >
                                                            <DeleteIcon sx={{ fontSize: 14 }} />
                                                        </IconButton>
                                                    </Box>
                                                ))}
                                            </Stack>
                                        )}
                                    </Box>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        onClick={handleCreateReview}
                                        disabled={isSubmitting}
                                        sx={{
                                            borderRadius: 2,
                                            fontWeight: 600,
                                        }}
                                    >
                                        {isSubmitting ? t('common.loading') : t('reviews.submit')}
                                    </Button>
                                </Stack>
                            </Box>
                        )}
                        {canCreateReview.alreadyReviewed && (
                            <Alert severity="info" sx={{ py: 0.5 }}>
                                {t('reviews.alreadyReviewed')}
                            </Alert>
                        )}
                        {canCreateReview.noClosedLead && (
                            <Alert severity="info" sx={{ py: 0.5 }}>
                                {t('reviews.needClosedLead')}
                            </Alert>
                        )}
                    </>
                )}

                {isLoading ? (
                    <Typography color="text.secondary">{t('common.loading')}</Typography>
                ) : isError ? (
                    <ErrorState error={error} onRetry={onRetry} />
                ) : !reviews.length ? (
                    <Typography color="text.secondary">{t('reviews.noReviewsYet')}</Typography>
                ) : (
                    <Stack spacing={2}>
                        {reviews.map((review: any) => (
                            <Card
                                key={review.id}
                                variant="outlined"
                                sx={{
                                    borderRadius: 2,
                                    bgcolor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    transition: 'all 0.25s ease',
                                    '&:hover': {
                                        boxShadow: '0 6px 20px rgba(13, 148, 136, 0.1)',
                                        transform: 'translateY(-2px)',
                                        borderColor: 'rgba(13, 148, 136, 0.25)',
                                    },
                                }}
                            >
                                <CardContent>
                                    <Stack spacing={1.5}>
                                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                                    {review.clientName?.trim() ||
                                                    (review.client && [review.client.firstName, review.client.lastName].filter(Boolean).join(' ').trim()) ||
                                                    t('reviews.client')}
                                                </Typography>
                                                <Chip
                                                    icon={<StarIcon sx={{ color: 'warning.main' }} />}
                                                    label={review.rating}
                                                    size="small"
                                                        sx={{
                                                        bgcolor: 'rgba(245, 158, 11, 0.12)',
                                                        color: 'warning.main',
                                                        fontWeight: 600,
                                                    }}
                                                />
                                            </Stack>
                                            {review.createdAt && (
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDateShort(review.createdAt, locale)}
                                                </Typography>
                                            )}
                                        </Stack>

                                        {/* Review Criteria */}
                                        {review.reviewCriteria && review.reviewCriteria.length > 0 && (
                                            <Stack direction="row" spacing={1} flexWrap="wrap">
                                                {review.reviewCriteria.map((crit: any) => (
                                                    <Chip
                                                        key={crit.id}
                                                        label={`${t(`reviews.criteria.${crit.criteria}`, crit.criteria)}: ${crit.rating}`}
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                ))}
                                            </Stack>
                                        )}

                                        {review.comment && (
                                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                                {review.comment}
                                            </Typography>
                                        )}

                                        {review.reviewFiles && review.reviewFiles.length > 0 && (
                                            <Grid container spacing={1}>
                                                {review.reviewFiles.map((rf: any) => {
                                                    const src = mediaUrl(rf.file?.path ?? rf.file?.url);
                                                    return (
                                                        <Grid item xs={6} sm={4} md={3} key={rf.id}>
                                                            <CardMedia
                                                                component="img"
                                                                height={100}
                                                                image={src}
                                                                alt="Review photo"
                                                                sx={{ borderRadius: 1, cursor: 'pointer' }}
                                                                onClick={() => window.open(src, '_blank')}
                                                            />
                                                        </Grid>
                                                    );
                                                })}
                                            </Grid>
                                        )}
                                    </Stack>
                                </CardContent>
                            </Card>
                        ))}
                    </Stack>
                )}
            </Stack>
        </SectionCard>
    );
};
