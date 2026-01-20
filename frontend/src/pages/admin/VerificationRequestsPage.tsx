import React from 'react';
import {
  Stack,
  Box,
  Typography,
  Chip,
  IconButton,
  Fade,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  Paper,
  Grid,
  useTheme,
} from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { PageHeader } from '@/components/ui/PageHeader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { useGetPendingVerificationsQuery, useReviewVerificationMutation, useGetVerificationDetailsQuery } from '@/features/verification/verificationApi';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { mediaUrl } from '@/utils/media';

export default function VerificationRequestsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = React.useState(false);
  const [decision, setDecision] = React.useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [notes, setNotes] = React.useState('');

  const q = useGetPendingVerificationsQuery({ page, limit });
  const detailQuery = useGetVerificationDetailsQuery(selectedId!, { skip: !selectedId });
  const [reviewVerification, { isLoading: isReviewing }] = useReviewVerificationMutation();

  const handleReview = async () => {
    if (!selectedId) return;

    try {
      await reviewVerification({ id: selectedId, decision, notes: notes || undefined }).unwrap();
      toast.success(t('verification.reviewed', { defaultValue: 'Verification reviewed successfully' }));
      setReviewDialogOpen(false);
      setSelectedId(null);
      setNotes('');
      q.refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('verification.reviewError', { 
        defaultValue: 'Failed to review verification' 
      }));
    }
  };

  const handleOpenDetails = (id: string) => {
    setSelectedId(id);
    setReviewDialogOpen(true);
  };

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  // Извлекаем данные из обертки если есть (как в других админских страницах)
  const responseData = (q.data as any)?.data || q.data;
  const verifications = responseData?.verifications || [];
  const meta = responseData?.meta || { total: 0, page: 1, limit: 20, totalPages: 0 };

  const columns: GridColDef[] = [
    {
      field: 'master',
      headerName: 'Master',
      minWidth: 200,
      flex: 1,
      renderCell: (params) => {
        const master = params.row.master;
        const name = master?.firstName && master?.lastName 
          ? `${master.firstName} ${master.lastName}` 
          : 'N/A';
        return <Typography variant="body2">{name}</Typography>;
      },
    },
    {
      field: 'email',
      headerName: 'Email',
      minWidth: 200,
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {params.row.master?.user?.email || '-'}
        </Typography>
      ),
    },
    {
      field: 'phone',
      headerName: 'Phone',
      minWidth: 150,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.phone || '-'}
        </Typography>
      ),
    },
    {
      field: 'documentType',
      headerName: 'Document Type',
      minWidth: 150,
      renderCell: (params) => (
        <Typography variant="body2">{params.row.documentType || '-'}</Typography>
      ),
    },
    {
      field: 'documentNumber',
      headerName: 'Document Number',
      minWidth: 150,
      renderCell: (params) => (
        <Typography variant="body2">{params.row.documentNumber || '-'}</Typography>
      ),
    },
    {
      field: 'submittedAt',
      headerName: 'Submitted',
      minWidth: 180,
      renderCell: (params) => {
        const date = params.row.submittedAt ? new Date(params.row.submittedAt) : null;
        return (
          <Typography variant="body2" color="text.secondary">
            {date ? date.toLocaleString() : '-'}
          </Typography>
        );
      },
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityIcon />}
          onClick={() => handleOpenDetails(params.row.id)}
        >
          Review
        </Button>
      ),
    },
  ];

  // Извлекаем данные деталей из обертки если есть
  const detailData = detailQuery.data as any;
  const detail = detailData?.data || detailData;
  const isLoadingDetail = detailQuery.isLoading && selectedId;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader 
          title={t('verification.requestsTitle', { defaultValue: 'Verification Requests' })} 
          subtitle={t('verification.requestsSubtitle', { defaultValue: 'Review and approve master verification requests' })}
        />

        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <PaginatedDataGrid
            data={{ items: verifications, meta }}
            loading={q.isLoading}
            page={page}
            limit={limit}
            columns={columns}
            onPageChange={(newPage: number, newLimit: number) => {
              setPage(newPage);
              setLimit(newLimit);
            }}
          />
        </Paper>

        {/* Review Dialog */}
        <Dialog
          open={reviewDialogOpen}
          onClose={() => {
            setReviewDialogOpen(false);
            setSelectedId(null);
            setNotes('');
          }}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              bgcolor: 'background.paper',
              borderRadius: 3,
              boxShadow: isDark
                ? '0 8px 32px rgba(0, 0, 0, 0.6)'
                : '0 8px 32px rgba(0, 0, 0, 0.15)',
            },
          }}
        >
          <DialogTitle>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="h6">
                {t('verification.reviewRequest', { defaultValue: 'Review Verification Request' })}
              </Typography>
              <IconButton
                onClick={() => {
                  setReviewDialogOpen(false);
                  setSelectedId(null);
                  setNotes('');
                }}
                size="small"
              >
                <CloseIcon />
              </IconButton>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {isLoadingDetail ? (
              <LoadingState />
            ) : detail ? (
              <Stack spacing={3}>
                {/* Master Info */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.masterInfo', { defaultValue: 'Master Information' })}
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.name', { defaultValue: 'Name' })}
                      </Typography>
                      <Typography variant="body1">
                        {detail.master?.firstName} {detail.master?.lastName}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.email', { defaultValue: 'Email' })}
                      </Typography>
                      <Typography variant="body1">{detail.master?.user?.email}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.phone', { defaultValue: 'Phone' })}
                      </Typography>
                      <Typography variant="body1">{detail.phone}</Typography>
                      <Chip
                        label={detail.phoneVerified ? 'Verified' : 'Not Verified'}
                        size="small"
                        color={detail.phoneVerified ? 'success' : 'warning'}
                        sx={{ mt: 0.5 }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.category', { defaultValue: 'Category' })}
                      </Typography>
                      <Typography variant="body1">{detail.master?.category?.name || '-'}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.city', { defaultValue: 'City' })}
                      </Typography>
                      <Typography variant="body1">{detail.master?.city?.name || '-'}</Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                {/* Document Info */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.documentInfo', { defaultValue: 'Document Information' })}
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.documentType', { defaultValue: 'Document Type' })}
                      </Typography>
                      <Typography variant="body1">{detail.documentType}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('verification.documentNumber', { defaultValue: 'Document Number' })}
                      </Typography>
                      <Typography variant="body1">{detail.documentNumber}</Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                {/* Documents */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.documents', { defaultValue: 'Uploaded Documents' })}
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {detail.documentFront && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {t('verification.documentFront', { defaultValue: 'Document Front' })}
                        </Typography>
                        <Box
                          component="img"
                          src={detail.documentFront.path?.startsWith('http') 
                            ? detail.documentFront.path 
                            : mediaUrl(detail.documentFront.path)}
                          alt="Document front"
                          sx={{
                            width: '100%',
                            maxHeight: 300,
                            objectFit: 'contain',
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        />
                      </Grid>
                    )}
                    {detail.documentBack && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {t('verification.documentBack', { defaultValue: 'Document Back' })}
                        </Typography>
                        <Box
                          component="img"
                          src={detail.documentBack.path?.startsWith('http') 
                            ? detail.documentBack.path 
                            : mediaUrl(detail.documentBack.path)}
                          alt="Document back"
                          sx={{
                            width: '100%',
                            maxHeight: 300,
                            objectFit: 'contain',
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        />
                      </Grid>
                    )}
                    {detail.selfie && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {t('verification.selfie', { defaultValue: 'Selfie with Document' })}
                        </Typography>
                        <Box
                          component="img"
                          src={detail.selfie.path?.startsWith('http') 
                            ? detail.selfie.path 
                            : mediaUrl(detail.selfie.path)}
                          alt="Selfie"
                          sx={{
                            width: '100%',
                            maxHeight: 300,
                            objectFit: 'contain',
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        />
                      </Grid>
                    )}
                  </Grid>
                </Box>

                <Divider />

                {/* Review Section */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.review', { defaultValue: 'Review Decision' })}
                  </Typography>
                  <Stack spacing={2} sx={{ mt: 1 }}>
                    <Stack direction="row" spacing={2}>
                      <Button
                        variant={decision === 'APPROVE' ? 'contained' : 'outlined'}
                        color="success"
                        fullWidth
                        onClick={() => setDecision('APPROVE')}
                        startIcon={<CheckCircleIcon />}
                      >
                        {t('verification.approve', { defaultValue: 'Approve' })}
                      </Button>
                      <Button
                        variant={decision === 'REJECT' ? 'contained' : 'outlined'}
                        color="error"
                        fullWidth
                        onClick={() => setDecision('REJECT')}
                        startIcon={<CancelIcon />}
                      >
                        {t('verification.reject', { defaultValue: 'Reject' })}
                      </Button>
                    </Stack>
                    {decision === 'REJECT' && (
                      <TextField
                        label={t('verification.rejectionReason', { defaultValue: 'Reason for rejection' })}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        multiline
                        rows={3}
                        fullWidth
                        required
                      />
                    )}
                  </Stack>
                </Box>
              </Stack>
            ) : (
              <ErrorState error={detailQuery.error} onRetry={detailQuery.refetch} />
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setReviewDialogOpen(false);
                setSelectedId(null);
                setNotes('');
              }}
            >
              {t('common.cancel', { defaultValue: 'Cancel' })}
            </Button>
            <Button
              onClick={handleReview}
              variant="contained"
              color={decision === 'APPROVE' ? 'success' : 'error'}
              disabled={isReviewing || (decision === 'REJECT' && !notes.trim())}
            >
              {isReviewing
                ? t('verification.reviewing', { defaultValue: 'Processing...' })
                : decision === 'APPROVE'
                ? t('verification.approve', { defaultValue: 'Approve' })
                : t('verification.reject', { defaultValue: 'Reject' })}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Fade>
  );
}
