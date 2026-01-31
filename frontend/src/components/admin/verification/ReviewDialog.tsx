import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  IconButton,
  Grid,
  Chip,
  TextField,
  Divider,
  useTheme,
  Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useTranslation } from 'react-i18next';
import { mediaUrl } from '@/utils/media';

interface ReviewDialogProps {
  open: boolean;
  detail: any;
  isLoadingDetail: boolean;
  detailError: any;
  onRefetchDetail: () => void;
  decision: 'APPROVE' | 'REJECT';
  notes: string;
  isReviewing: boolean;
  onDecisionChange: (decision: 'APPROVE' | 'REJECT') => void;
  onNotesChange: (notes: string) => void;
  onClose: () => void;
  onReview: () => void;
}

export default function ReviewDialog({
  open,
  detail,
  isLoadingDetail,
  detailError,
  onRefetchDetail,
  decision,
  notes,
  isReviewing,
  onDecisionChange,
  onNotesChange,
  onClose,
  onReview,
}: ReviewDialogProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
            {t('verification.reviewRequest')}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        {isLoadingDetail ? (
          <LoadingState />
        ) : detailError ? (
          <ErrorState error={detailError} onRetry={onRefetchDetail} />
        ) : detail ? (
          <Stack spacing={3}>
            {/* Master Info */}
            <Box>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                {t('verification.masterInfo')}
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.name')}
                  </Typography>
                  <Typography variant="body1">
                    {detail.master?.firstName} {detail.master?.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.email')}
                  </Typography>
                  <Typography variant="body1">{detail.master?.user?.email}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.phone')}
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
                    {t('verification.category')}
                  </Typography>
                  <Typography variant="body1">{detail.master?.category?.name || '-'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.city')}
                  </Typography>
                  <Typography variant="body1">{detail.master?.city?.name || '-'}</Typography>
                </Grid>
              </Grid>
            </Box>

            <Divider />

            {/* Document Info */}
            <Box>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                {t('verification.documentInfo')}
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.documentType')}
                  </Typography>
                  <Typography variant="body1">{detail.documentType}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    {t('verification.documentNumber')}
                  </Typography>
                  <Typography variant="body1">{detail.documentNumber}</Typography>
                </Grid>
              </Grid>
            </Box>

            <Divider />

            {/* Documents */}
            <Box>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                {t('verification.documents')}
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {detail.documentFront && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('verification.documentFront')}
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
                      {t('verification.documentBack')}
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
                      {t('verification.selfie')}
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

            {/* First 100 / PREMIUM hint */}
            {detail?.willReceivePremium !== undefined && (
              <Alert
                severity={detail.willReceivePremium ? 'success' : 'info'}
                icon={detail.willReceivePremium ? <WorkspacePremiumIcon /> : undefined}
                sx={{ borderRadius: 2 }}
              >
                {detail.willReceivePremium
                  ? t('verification.ifApprovePremium', {
                      slot: detail.nextSlotNumber ?? (detail.approvedCount ?? 0) + 1,
                      total: detail.first100Limit ?? 100,
                    })
                  : t('verification.ifApproveNoPremium')}
              </Alert>
            )}

            {/* Review Section */}
            <Box>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                {t('verification.review')}
              </Typography>
              <Stack spacing={2} sx={{ mt: 1 }}>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant={decision === 'APPROVE' ? 'contained' : 'outlined'}
                    color="success"
                    fullWidth
                    onClick={() => onDecisionChange('APPROVE')}
                    startIcon={<CheckCircleIcon />}
                  >
                    {t('verification.approve')}
                  </Button>
                  <Button
                    variant={decision === 'REJECT' ? 'contained' : 'outlined'}
                    color="error"
                    fullWidth
                    onClick={() => onDecisionChange('REJECT')}
                    startIcon={<CancelIcon />}
                  >
                    {t('verification.reject')}
                  </Button>
                </Stack>
                {decision === 'REJECT' && (
                  <TextField
                    label={t('verification.rejectionReason')}
                    value={notes}
                    onChange={(e) => onNotesChange(e.target.value)}
                    multiline
                    rows={3}
                    fullWidth
                    required
                  />
                )}
              </Stack>
            </Box>
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button
          onClick={onReview}
          variant="contained"
          color={decision === 'APPROVE' ? 'success' : 'error'}
          disabled={isReviewing || (decision === 'REJECT' && !notes.trim())}
        >
          {isReviewing
            ? t('verification.reviewing')
            : decision === 'APPROVE'
            ? t('verification.approve')
            : t('verification.reject')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
