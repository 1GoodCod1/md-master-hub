import React from 'react';
import { Button, Stack, Paper, Box, Container, Typography, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectPlan, selectIsVerified } from '@/features/auth/selectors';
import { useFilesUploadMutation } from '@/features/files/filesApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { MasterGalleryGrid } from '@/components/ui/MasterGalleryGrid';
import {
  useMastersMyPhotosQuery,
  useMastersRemovePhotoMutation,
  useMastersSetAvatarMutation,
} from '@/features/masters/masterPhotosApi';
import { TariffPlan, maxPhotosForPlan } from '@/features/auth/plan';

export default function FilesPage() {
  const { t } = useTranslation();
  const photos = useMastersMyPhotosQuery();
  const [upload, up] = useFilesUploadMutation();
  const [setAvatar, setAvatarState] = useMastersSetAvatarMutation();
  const [removePhoto, removeState] = useMastersRemovePhotoMutation();

  const plan: TariffPlan = useAppSelector(selectPlan) ?? 'BASIC';
  const isVerified = useAppSelector(selectIsVerified);
  const limit = maxPhotosForPlan(plan);

  const busyId = (setAvatarState as any)?.originalArgs?.fileId || (removeState as any)?.originalArgs?.fileId || null;
  const busy = up.isLoading || setAvatarState.isLoading || removeState.isLoading;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isVerified) {
      toast.error(t('files.uploadDisabledVerification'));
      e.target.value = '';
      return;
    }
    if (reached) {
      toast.error(t('files.photoLimitReached', { current: items.length, limit }));
      e.target.value = '';
      return;
    }

    try {
      await upload({ file }).unwrap();
      toast.success(t('files.uploadedSuccess'));
      photos.refetch();
    } catch (err: any) {
      toast.error(err?.data?.message ?? err?.message ?? t('files.uploadFailed'));
    } finally {
      e.target.value = '';
    }
  }

  if (photos.isLoading) return <LoadingState />;
  if (photos.isError) return <ErrorState error={photos.error} onRetry={photos.refetch} />;

  const avatarFileId = photos.data?.avatarFileId ?? null;
  const items = Array.isArray(photos.data?.items) ? photos.data.items : [];

  const reached = items.length >= limit;

  const normalizedItems = items.map((f: any) => ({
    ...f,
    path: f.path ?? f.url,
  }));

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader 
        title={t('files.title')} 
        subtitle={t('files.subtitle', { limit })} 
      />

      {/* Upload Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
          mb: 3,
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CloudUploadIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                {t('files.upload')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                {t('files.uploadSubtitle')}
              </Typography>
            </Box>
          </Box>
          <Button
            component="label"
            variant="contained"
            disabled={up.isLoading || reached || !isVerified}
            startIcon={<CloudUploadIcon />}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: reached ? 'none' : '0 4px 12px rgba(25, 118, 210, 0.3)',
              '&:hover': {
                boxShadow: reached ? 'none' : '0 6px 16px rgba(25, 118, 210, 0.4)',
              },
            }}
          >
            {!isVerified
              ? t('files.uploadDisabledVerification')
              : reached
                ? t('files.limitReachedButton', { current: items.length, limit })
                : up.isLoading
                  ? t('files.uploadingButton')
                  : t('files.uploadImageButton')
            }
            <input hidden type="file" accept="image/*" onChange={onPick} disabled={!isVerified} />
          </Button>
        </Box>
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 3 }}>
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            <Stack spacing={1}>
              <Typography variant="body2">• {t('files.onlyImagesRule')}</Typography>
              <Typography variant="body2">• {t('files.galleryLimitRule', { limit, current: items.length })}</Typography>
              <Typography variant="body2">• {t('files.setAnyPhotoAsAvatarRule')}</Typography>
            </Stack>
          </Alert>
        </Box>
      </Paper>

      {/* Gallery Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <PhotoLibraryIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
              {t('files.myGallery')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('files.myGallerySubtitle')}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {photos.isLoading ? (
            <LoadingState label={t('files.loadingGallery')} />
          ) : photos.isError ? (
            <ErrorState error={(photos as any).error} onRetry={(photos as any).refetch} />
          ) : !items.length ? (
            <EmptyState
              title={t('files.noPhotosYet')}
              description={t('files.noPhotosDescription', { limit })}
              icon="🖼️"
            />
          ) : (
            <MasterGalleryGrid
              items={normalizedItems}
              avatarFileId={avatarFileId}
              busyId={busy ? busyId : null}
              onSetAvatar={async (fileId) => {
                try {
                  await setAvatar({ fileId }).unwrap();
                  toast.success(t('files.avatarUpdated'));
                  photos.refetch();
                } catch (e: any) {
                  toast.error(e?.data?.message ?? e?.message ?? t('files.failedToSetAvatar'));
                }
              }}
              onRemove={async (fileId) => {
                try {
                  await removePhoto({ fileId }).unwrap();
                  toast.success(t('files.removeFromGallery'));
                  photos.refetch();
                } catch (e: any) {
                  toast.error(e?.data?.message ?? e?.message ?? t('files.failedToRemovePhoto'));
                }
              }}
            />
          )}
        </Box>
      </Paper>
    </Container>
  );
}
