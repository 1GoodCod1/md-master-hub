import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Stack,
  Button,
  Alert,
  TextField,
  MenuItem,
  Divider,
  Grid,
  Chip,
  Card,
  CardMedia,
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import DescriptionIcon from '@mui/icons-material/Description';
import PhoneIcon from '@mui/icons-material/Phone';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useGetMyVerificationStatusQuery, useSubmitVerificationMutation } from '@/features/verification/verificationApi';
import { useFilesUploadMutation } from '@/features/files/filesApi';
import { useAuthMeQuery } from '@/features/auth/authApi';
import { mediaUrl } from '@/utils/media';
import { UnsavedChangesPrompt } from '@/hooks/useUnsavedChangesPrompt';

const documentTypes = [
  { value: 'PASSPORT', label: 'Паспорт' },
  { value: 'ID_CARD', label: 'ID карта' },
  { value: 'DRIVER_LICENSE', label: 'Водительское удостоверение' },
];

const schema = Yup.object({
  documentType: Yup.string().required('Тип документа обязателен'),
  documentNumber: Yup.string().required('Номер документа обязателен'),
  phone: Yup.string().required('Телефон обязателен'),
});

export default function VerificationPage() {
  const { t } = useTranslation();
  const statusQuery = useGetMyVerificationStatusQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [submitVerification, { isLoading: isSubmitting }] = useSubmitVerificationMutation();
  const [uploadFile, { isLoading: isUploading }] = useFilesUploadMutation();
  const { data: meData } = useAuthMeQuery();
  
  const userPhone = (meData as any)?.phone || '';

  const [documentFrontId, setDocumentFrontId] = useState<string>('');
  const [documentBackId, setDocumentBackId] = useState<string>('');
  const [selfieId, setSelfieId] = useState<string>('');

  const [documentFrontPreview, setDocumentFrontPreview] = useState<string>('');
  const [documentBackPreview, setDocumentBackPreview] = useState<string>('');
  const [selfiePreview, setSelfiePreview] = useState<string>('');

  const handleFileUpload = async (file: File, setPreview: (url: string) => void, setFileId: (id: string) => void) => {
    try {
      const result = await uploadFile({ file }).unwrap();
      const fileData = (result as any)?.data ?? result;
      const fileId = fileData?.id || fileData?.fileId;
      setFileId(fileId);
      setPreview(fileData?.url || fileData?.path || '');
      toast.success(t('verification.fileUploaded'));
    } catch (error: any) {
      toast.error(error?.data?.message || t('verification.fileUploadError'));
    }
  };

  // Извлекаем данные статуса (даже если еще загружаются)
  const statusData = statusQuery.data as any;
  const actualData = statusData?.data || statusData;
  const isVerified = actualData?.isVerified || false;
  const pendingVerification = actualData?.pendingVerification || false;
  const verification = actualData?.verification;  

  useEffect(() => {
    if (pendingVerification && verification?.status === 'PENDING') {
      const interval = setInterval(() => {
        statusQuery.refetch();
      }, 10000); 

      return () => clearInterval(interval);
    }
  }, [pendingVerification, verification?.status, statusQuery.refetch]);

  // Ранние возвраты после всех хуков
  if (statusQuery.isLoading) return <LoadingState />;
  if (statusQuery.isError) return <ErrorState error={statusQuery.error} onRetry={statusQuery.refetch} />;


  if (isVerified && !pendingVerification) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
        <PageHeader
          title={t('verification.title')}
          subtitle={t('verification.verifiedSubtitle')}
        />
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: 'background.paper',
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
            {t('verification.verified')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('verification.verifiedMessage')}
          </Typography>
        </Paper>
      </Container>
    );
  }

  if (pendingVerification) {
    const docTypeLabel = verification?.documentType 
      ? (documentTypes.find(d => d.value === verification.documentType)?.label || verification.documentType)
      : '-';
    const submittedDate = verification?.submittedAt ? new Date(verification.submittedAt).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) : '';

    const getImageUrl = (file: any) => {
      if (!file) return null;
      const url = file.url || file.path;
      return url?.startsWith('http') ? url : mediaUrl(url);
    };

    return (
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
        <PageHeader
          title={t('verification.title')}
          subtitle={t('verification.pendingSubtitle')}
        />
        
        <Paper
          sx={{
            p: 4,
            bgcolor: 'background.paper',
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack spacing={3}>
            {/* Статус и иконка */}
            <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
              <HourglassEmptyIcon sx={{ fontSize: 60, color: 'warning.main' }} />
              <Stack>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {t('verification.pending')}
                </Typography>
                <Chip 
                  label={t('verification.status.pending')} 
                  color="warning" 
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Stack>
            </Stack>

            <Alert severity="info" sx={{ width: '100%' }}>
              <Typography variant="body2">
                {t('verification.pendingMessage')}
              </Typography>
            </Alert>

            <Divider />

            {/* Детали заявки */}
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {t('verification.requestDetails')}
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {t('verification.documentType')}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {docTypeLabel}
                    </Typography>
                  </Stack>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {t('verification.documentNumber')}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {verification?.documentNumber || '-'}
                    </Typography>
                  </Stack>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {t('verification.phone')}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {verification?.phone || '-'}
                      </Typography>
                      {verification?.phoneVerified && (
                        <Chip label={t('verification.verifiedBadge')} size="small" color="success" />
                      )}
                    </Stack>
                  </Stack>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {t('verification.submittedAt')}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {submittedDate}
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>

              <Divider />

              {/* Загруженные файлы */}
              <Stack spacing={2}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {t('verification.uploadedDocuments')}
                </Typography>

                <Grid container spacing={2}>
                  {verification?.documentFront && (
                    <Grid item xs={12} sm={6}>
                      <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                        <CardMedia
                          component="img"
                          height={200}
                          image={getImageUrl(verification.documentFront)}
                          alt={t('verification.documentFront')}
                          sx={{ objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => window.open(getImageUrl(verification.documentFront), '_blank')}
                        />
                        <Box sx={{ p: 1.5 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {t('verification.documentFront')}
                          </Typography>
                        </Box>
                      </Card>
                    </Grid>
                  )}

                  {verification?.documentBack && (
                    <Grid item xs={12} sm={6}>
                      <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                        <CardMedia
                          component="img"
                          height={200}
                          image={getImageUrl(verification.documentBack)}
                          alt={t('verification.documentBack')}
                          sx={{ objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => window.open(getImageUrl(verification.documentBack), '_blank')}
                        />
                        <Box sx={{ p: 1.5 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {t('verification.documentBack')}
                          </Typography>
                        </Box>
                      </Card>
                    </Grid>
                  )}

                  {verification?.selfie && (
                    <Grid item xs={12} sm={6}>
                      <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                        <CardMedia
                          component="img"
                          height={200}
                          image={getImageUrl(verification.selfie)}
                          alt={t('verification.selfie')}
                          sx={{ objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => window.open(getImageUrl(verification.selfie), '_blank')}
                        />
                        <Box sx={{ p: 1.5 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {t('verification.selfie')}
                          </Typography>
                        </Box>
                      </Card>
                    </Grid>
                  )}
                </Grid>
              </Stack>

              <Alert severity="warning" sx={{ width: '100%', mt: 2 }}>
                <Typography variant="body2">
                  {t('verification.restrictionsActive')}
                </Typography>
              </Alert>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    );
  }

  // 3. Иначе (isVerified === false, нет pending заявки или статус REJECTED) 
  //    → показываем форму для загрузки документов
  //    После нажатия "Submit" → автоматически переключается на экран PENDING (через refetch)
  const canSubmit = !pendingVerification || verification?.status === 'REJECTED';

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('verification.title')}
        subtitle={t('verification.subtitle')}
      />

      {verification?.status === 'REJECTED' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight={600} gutterBottom>
            {t('verification.rejected')}
          </Typography>
          {verification.notes && (
            <Typography variant="body2">
              {t('verification.rejectionReason')}: {verification.notes}
            </Typography>
          )}
        </Alert>
      )}

      <Paper
        sx={{
          p: 4,
          bgcolor: 'background.paper',
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Formik
          initialValues={{
            documentType: verification?.documentType || '',
            documentNumber: verification?.documentNumber || '',
            phone: userPhone,
          }}
          validationSchema={schema}
          enableReinitialize
          onSubmit={async (values) => {
            if (!documentFrontId) {
              toast.error(t('verification.documentFrontRequired'));
              return;
            }

            try {
              await submitVerification({
                documentType: values.documentType,
                documentNumber: values.documentNumber,
                documentFrontId,
                documentBackId: documentBackId || undefined,
                selfieId: selfieId || undefined,
                phone: values.phone,
              }).unwrap();

              toast.success(t('verification.submitted'));
              
              // Явно обновляем статус для гарантированного обновления UI
              await statusQuery.refetch();
            } catch (error: any) {
              toast.error(error?.data?.message || error?.message || t('verification.submitError'));
            }
          }}
        >
          {({ handleSubmit, values, handleChange, errors, touched, dirty }) => (
            <>
              <UnsavedChangesPrompt when={dirty} message={t('unsaved.leaveConfirm')} />
              <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <Alert severity="info">
                  <Typography variant="body2">
                    {t('verification.info')}
                  </Typography>
                </Alert>

                {/* Phone */}
                <TextField
                  name="phone"
                  label={t('verification.phone')}
                  value={values.phone}
                  onChange={handleChange}
                  error={!!(touched.phone && errors.phone)}
                  helperText={touched.phone && errors.phone ? String(errors.phone) : ''}
                  fullWidth
                  required
                  InputProps={{
                    startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />

                {/* Document Type */}
                <TextField
                  select
                  name="documentType"
                  label={t('verification.documentType')}
                  value={values.documentType}
                  onChange={handleChange}
                  error={!!(touched.documentType && errors.documentType)}
                  helperText={touched.documentType && errors.documentType ? String(errors.documentType) : ''}
                  fullWidth
                  required
                  InputProps={{
                    startAdornment: <DescriptionIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                >
                  {documentTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>

                {/* Document Number */}
                <TextField
                  name="documentNumber"
                  label={t('verification.documentNumber')}
                  value={values.documentNumber}
                  onChange={handleChange}
                  error={!!(touched.documentNumber && errors.documentNumber)}
                  helperText={touched.documentNumber && errors.documentNumber ? String(errors.documentNumber) : ''}
                  fullWidth
                  required
                />

                <Divider />

                {/* Document Front Upload */}
                <Box>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.documentFrontSide')} *
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Button
                      component="label"
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      disabled={isUploading}
                    >
                      {documentFrontId ? t('verification.changeFile') : t('verification.upload')}
                      <input hidden type="file" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, setDocumentFrontPreview, setDocumentFrontId);
                      }} />
                    </Button>
                    {documentFrontPreview && (
                      <Box sx={{ width: 100, height: 100, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                        <img src={documentFrontPreview.startsWith('http') ? documentFrontPreview : mediaUrl(documentFrontPreview)} alt="Document front" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </Box>
                    )}
                  </Stack>
                  {!documentFrontId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                      {t('verification.documentFrontRequired')}
                    </Typography>
                  )}
                </Box>

                {/* Document Back Upload (optional) */}
                <Box>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.documentBackSide')} ({t('verification.optional')})
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Button
                      component="label"
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      disabled={isUploading}
                    >
                      {documentBackId ? t('verification.changeFile') : t('verification.upload')}
                      <input hidden type="file" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, setDocumentBackPreview, setDocumentBackId);
                      }} />
                    </Button>
                    {documentBackPreview && (
                      <Box sx={{ width: 100, height: 100, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                        <img src={documentBackPreview.startsWith('http') ? documentBackPreview : mediaUrl(documentBackPreview)} alt="Document back" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </Box>
                    )}
                  </Stack>
                </Box>

                {/* Selfie Upload (optional) */}
                <Box>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('verification.selfie')} ({t('verification.optional')})
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Button
                      component="label"
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      disabled={isUploading}
                    >
                      {selfieId ? t('verification.changeFile') : t('verification.upload')}
                      <input hidden type="file" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, setSelfiePreview, setSelfieId);
                      }} />
                    </Button>
                    {selfiePreview && (
                      <Box sx={{ width: 100, height: 100, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                        <img src={selfiePreview.startsWith('http') ? selfiePreview : mediaUrl(selfiePreview)} alt="Selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </Box>
                    )}
                  </Stack>
                </Box>

                <Divider />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={!canSubmit || isSubmitting || isUploading || !documentFrontId}
                  sx={{ py: 1.5 }}
                >
                  {isSubmitting 
                    ? t('verification.submitting')
                    : t('verification.submit')
                  }
                </Button>
              </Stack>
            </form>
            </>
          )}
        </Formik>
      </Paper>
    </Container>
  );
}
