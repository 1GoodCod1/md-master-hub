import { useState, useMemo } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Stack,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  Card,
  CardContent,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { useReviewsCreateMutation, useReviewsCanCreateQuery } from '@/features/reviews/reviewsApi';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FilterListIcon from '@mui/icons-material/FilterList';
import StarIcon from '@mui/icons-material/Star';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link as RouterLink } from 'react-router-dom';
import { encodeId } from '@/utils/id-encoder';

const STATUS_OPTIONS = ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'] as const;
type Status = (typeof STATUS_OPTIONS)[number];
type FilterStatus = Status | 'ALL';

function extractItems(resp: any): any[] {
  if (!resp) return [];
  // TransformInterceptor и типичная обёртка { data: T }
  if (typeof resp === 'object' && Array.isArray(resp.data)) return resp.data;
  const root = resp?.data ?? resp;
  if (!root) return [];
  if (Array.isArray(root)) return root;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.rows)) return root.rows;
  const nested = root?.data ?? root?.result ?? null;
  if (Array.isArray(nested)) return nested;
  if (Array.isArray(nested?.items)) return nested.items;
  return [];
}

const getStatusColor = (status: string, isDark: boolean) => {
  switch (status) {
    case 'NEW':
      return isDark ? '#ff8a50' : '#4A90E2';
    case 'IN_PROGRESS':
      return isDark ? '#ffb74d' : '#FFA726';
    case 'CLOSED':
      return isDark ? '#81c784' : '#66BB6A';
    case 'SPAM':
      return isDark ? '#e57373' : '#EF5350';
    default:
      return isDark ? '#757575' : '#9E9E9E';
  }
};

const getStatusBgColor = (status: string, isDark: boolean) => {
  switch (status) {
    case 'NEW':
      return isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)';
    case 'IN_PROGRESS':
      return isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)';
    case 'CLOSED':
      return isDark ? 'rgba(129, 199, 132, 0.15)' : 'rgba(102, 187, 106, 0.1)';
    case 'SPAM':
      return isDark ? 'rgba(229, 115, 115, 0.15)' : 'rgba(239, 83, 80, 0.1)';
    default:
      return isDark ? 'rgba(117, 117, 117, 0.1)' : 'rgba(158, 158, 158, 0.1)';
  }
};

type ReviewModalMaster = { id: string; firstName?: string; lastName?: string } | null;

function LeaveReviewButton({
  lead,
  onOpenModal,
  reviewsSubmittedMasterIds,
  isDark,
}: {
  lead: any;
  onOpenModal: (l: any) => void;
  reviewsSubmittedMasterIds: Set<string>;
  isDark: boolean;
}) {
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

export default function ClientLeadsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [status, setStatus] = useState<FilterStatus>('ALL');

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewModalMaster, setReviewModalMaster] = useState<ReviewModalMaster>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotos, setReviewPhotos] = useState<File[]>([]);
  const [reviewsSubmittedMasterIds, setReviewsSubmittedMasterIds] = useState<Set<string>>(() => new Set());

  const [createReview, createReviewState] = useReviewsCreateMutation();
  const [uploadMany] = useFilesUploadManyMutation();

  const params = useMemo(() => {
    if (status === 'ALL') return undefined;
    return { status };
  }, [status]);

  const { data, isLoading, isError, error, refetch } = useLeadsMyListQuery(params);
  const items = extractItems(data);

  if (isLoading) return <CardsSkeleton count={5} />;
  if (isError) return <ErrorState error={error as any} onRetry={refetch} />;

  const filteredItems = items;

  const handleOpenReviewModal = (lead: any) => {
    const master = lead?.master;
    if (!master?.id) return;
    setReviewModalMaster({ id: master.id, firstName: master.firstName, lastName: master.lastName });
    setReviewRating(5);
    setReviewComment('');
    setReviewPhotos([]);
    setReviewModalOpen(true);
  };

  const handleCloseReviewModal = () => {
    setReviewModalOpen(false);
    setReviewModalMaster(null);
    setReviewRating(5);
    setReviewComment('');
    setReviewPhotos([]);
  };

  const handleSubmitReview = async () => {
    if (!reviewModalMaster?.id) return;
    let fileIds: string[] = [];
    if (reviewPhotos.length) {
      try {
        const up = await uploadMany({ files: reviewPhotos }).unwrap();
        const items = up?.data?.items ?? up?.items ?? [];
        fileIds = items.map((x: any) => x.id).filter(Boolean);
      } catch (e: any) {
        toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to upload photos' }));
        return;
      }
    }
    try {
      await createReview({
        masterId: reviewModalMaster.id,
        rating: reviewRating,
        comment: reviewComment || undefined,
        fileIds: fileIds.length ? fileIds : undefined,
      }).unwrap();
      setReviewsSubmittedMasterIds((s) => new Set(s).add(reviewModalMaster.id));
      toast.success(t('reviews.created', { defaultValue: 'Review submitted. Thank you!' }));
      handleCloseReviewModal();
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to submit review' }));
    }
  };

  const reviewModalMasterName = reviewModalMaster
    ? [reviewModalMaster.firstName, reviewModalMaster.lastName].filter(Boolean).join(' ').trim() || 'Master'
    : '';

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.myLeads')}
        subtitle={t('clientDashboard.leadsSubtitle', { defaultValue: 'View and manage your leads sent to masters' })}
      />

      <Box sx={{ mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="status-filter-label">
            {t('clientDashboard.filterByStatus', { defaultValue: 'Filter by Status' })}
          </InputLabel>
          <Select
            labelId="status-filter-label"
            value={status}
            label={t('clientDashboard.filterByStatus', { defaultValue: 'Filter by Status' })}
            onChange={(e) => setStatus(e.target.value as FilterStatus)}
            startAdornment={<FilterListIcon sx={{ mr: 1, color: 'text.secondary' }} />}
            sx={{
              borderRadius: 2,
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'divider',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            }}
          >
            <MenuItem value="ALL">{t('common.all', 'All')}</MenuItem>
            {STATUS_OPTIONS.map((s) => (
              <MenuItem key={s} value={s}>
                {t(`leads.status.${s}`, s)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {filteredItems.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            borderRadius: 3,
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <MailOutlineOutlinedIcon
            sx={{
              fontSize: 64,
              color: 'text.secondary',
              mb: 2,
              opacity: 0.5,
            }}
          />
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            {t('clientDashboard.noLeads', { defaultValue: 'No leads found' })}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('clientDashboard.noLeadsSubtitle', {
              defaultValue: 'You haven\'t sent any leads yet. Browse masters and send your first lead!',
            })}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredItems.map((lead: any) => {
            const createdAt = new Date(lead.createdAt);
            const statusColor = getStatusColor(lead.status, isDark);
            const statusBgColor = getStatusBgColor(lead.status, isDark);

            return (
              <Grid item xs={12} key={lead.id}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: isDark
                        ? '0 8px 24px rgba(0, 0, 0, 0.4)'
                        : '0 8px 24px rgba(0, 0, 0, 0.12)',
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2}>
                      <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
                        <Box sx={{ flex: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                            <MailOutlineOutlinedIcon
                              sx={{
                                fontSize: 20,
                                color: isDark ? '#ff8a50' : '#4A90E2',
                              }}
                            />
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {lead.master?.firstName} {lead.master?.lastName}
                            </Typography>
                            <Chip
                              label={String(t(`leads.status.${lead.status}`, { defaultValue: lead.status }))}
                              size="small"
                              sx={{
                                bgcolor: statusBgColor,
                                color: statusColor,
                                fontWeight: 600,
                                border: '1px solid',
                                borderColor: statusColor,
                                '& .MuiChip-label': {
                                  px: 1.5,
                                },
                              }}
                            />
                          </Stack>

                          <Typography
                            variant="body1"
                            sx={{
                              color: 'text.primary',
                              mb: 2,
                              lineHeight: 1.6,
                            }}
                          >
                            {lead.message}
                          </Typography>
                        </Box>
                      </Stack>

                      <Divider sx={{ borderColor: 'divider' }} />

                      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ gap: 2 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PersonIcon
                            sx={{
                              fontSize: 18,
                              color: 'text.secondary',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            <strong>{t('clientDashboard.clientName', { defaultValue: 'Name' })}:</strong>{' '}
                            {lead.clientName || '—'}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="center">
                          <PhoneIcon
                            sx={{
                              fontSize: 18,
                              color: 'text.secondary',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            <strong>{t('clientDashboard.phone', { defaultValue: 'Phone' })}:</strong>{' '}
                            {lead.clientPhone || '—'}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="center">
                          <AccessTimeIcon
                            sx={{
                              fontSize: 18,
                              color: 'text.secondary',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {createdAt.toLocaleDateString()} {createdAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        </Stack>
                      </Stack>

                      {lead.master && (
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <LeaveReviewButton
                            lead={lead}
                            onOpenModal={handleOpenReviewModal}
                            reviewsSubmittedMasterIds={reviewsSubmittedMasterIds}
                            isDark={isDark}
                          />
                          <Button
                            component={RouterLink}
                            to={`/masters/${lead.master.slug || encodeId(lead.master.id)}${lead.status === 'CLOSED' ? '?review=1' : ''}`}
                            variant="outlined"
                            size="small"
                            sx={{
                              borderColor: 'divider',
                              color: 'text.primary',
                              '&:hover': {
                                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                              },
                            }}
                          >
                            {t('clientDashboard.viewMaster', { defaultValue: 'View Master' })}
                          </Button>
                        </Box>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Модальное окно «Оставить отзыв» для закрытого лида */}
      <Dialog
        open={reviewModalOpen}
        onClose={handleCloseReviewModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 0 }}>
          {t('reviews.leaveReview', { defaultValue: 'Leave review' })} — {reviewModalMasterName}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t('reviews.rating', { defaultValue: 'Rating' })}
              </Typography>
              <Stack direction="row" spacing={0.5}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <IconButton
                    key={v}
                    size="small"
                    onClick={() => setReviewRating(v)}
                    sx={{ p: 0.25 }}
                  >
                    <StarIcon
                      sx={{
                        fontSize: 32,
                        color: v <= reviewRating ? '#FFB800' : (isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)'),
                      }}
                    />
                  </IconButton>
                ))}
              </Stack>
            </Box>
            <TextField
              fullWidth
              size="small"
              multiline
              minRows={3}
              placeholder={t('reviews.commentPlaceholder', { defaultValue: 'Your review (optional)' })}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
                  '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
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
                  '&:hover': { borderColor: isDark ? '#ff8a50' : '#4A90E2', bgcolor: isDark ? 'rgba(255,138,80,0.05)' : 'rgba(74,144,226,0.05)' },
                }}
              >
                {t('reviews.addPhotos', { defaultValue: 'Add photos' })} ({reviewPhotos.length}/5)
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []);
                    const left = 5 - reviewPhotos.length;
                    if (left <= 0) return;
                    setReviewPhotos((p) => [...p, ...list.slice(0, left)]);
                    e.target.value = '';
                  }}
                />
              </Button>
              {reviewPhotos.length > 0 && (
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                  {reviewPhotos.map((f, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 1,
                        overflow: 'hidden',
                        position: 'relative',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Box
                        component="img"
                        src={URL.createObjectURL(f)}
                        alt=""
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => setReviewPhotos((p) => p.filter((_, j) => j !== i))}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                          bgcolor: 'rgba(0,0,0,0.5)',
                          color: '#fff',
                          width: 24,
                          height: 24,
                          '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, pt: 0 }}>
          <Button onClick={handleCloseReviewModal} color="inherit">
            {t('common.cancel', { defaultValue: 'Cancel' })}
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitReview}
            disabled={createReviewState.isLoading}
            sx={{
              bgcolor: isDark ? '#ff8a50' : '#4A90E2',
              fontWeight: 600,
              '&:hover': { bgcolor: isDark ? '#ff9d6b' : '#357ABD' },
            }}
          >
            {createReviewState.isLoading ? t('common.loading') : t('reviews.submit', { defaultValue: 'Submit' })}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
