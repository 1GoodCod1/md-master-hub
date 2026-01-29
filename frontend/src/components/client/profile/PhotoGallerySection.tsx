import { Paper, Box, Typography, Button, Alert, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { MasterGalleryGrid } from '@/components/ui/MasterGalleryGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState, ErrorState } from '@/components/common/States';

interface PhotoGallerySectionProps {
  photoItems: any[];
  avatarFileId: string | null;
  reachedLimit: boolean;
  photoLimit: number;
  isVerified?: boolean;
  uploadLoading: boolean;
  setAvatarLoading: boolean;
  removePhotoLoading: boolean;
  busyFileId: string | null;
  photosLoading: boolean;
  photosError: any;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSetAvatar: (fileId: string) => Promise<void>;
  onRemovePhoto: (fileId: string) => Promise<void>;
  onPhotosRefetch: () => void;
}

export default function PhotoGallerySection({
  photoItems,
  avatarFileId,
  reachedLimit,
  photoLimit,
  isVerified = true,
  uploadLoading,
  setAvatarLoading: _setAvatarLoading,
  removePhotoLoading: _removePhotoLoading,
  busyFileId,
  photosLoading,
  photosError,
  onFileUpload,
  onSetAvatar,
  onRemovePhoto,
  onPhotosRefetch,
}: PhotoGallerySectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        mt: 3,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.3)'
            : '0 8px 24px rgba(0, 0, 0, 0.12)',
        },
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
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PhotoLibraryIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2', opacity: 0.8 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
              {t('clientProfile.myGallery', { defaultValue: 'My Photo Gallery' })}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('clientProfile.gallerySubtitle', {
                defaultValue: `Manage your photos (${photoItems.length}/${photoLimit})`,
              })}
            </Typography>
          </Box>
        </Box>
        <input
          accept="image/*"
          style={{ display: 'none' }}
          id="gallery-photo-upload"
          type="file"
          onChange={onFileUpload}
          disabled={uploadLoading || reachedLimit || !isVerified}
        />
        <label htmlFor="gallery-photo-upload">
          <Button
            component="span"
            variant="contained"
            size="medium"
            startIcon={<PhotoCameraIcon />}
            disabled={uploadLoading || reachedLimit || !isVerified}
            sx={{
              bgcolor: isDark ? '#ff8a50' : '#4A90E2',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              boxShadow: isDark ? '0 2px 8px rgba(255, 138, 80, 0.3)' : '0 2px 8px rgba(74, 144, 226, 0.3)',
              '&:hover': {
                bgcolor: isDark ? '#ff9d6b' : '#357ABD',
                boxShadow: isDark ? '0 4px 12px rgba(255, 138, 80, 0.4)' : '0 4px 12px rgba(74, 144, 226, 0.4)',
              },
              '&:disabled': { opacity: 0.6 },
            }}
          >
            {!isVerified
              ? t('clientProfile.uploadDisabledVerification', { defaultValue: 'Verify your phone to add photos to gallery.' })
              : reachedLimit
                ? t('clientProfile.limitReached', { defaultValue: `Limit reached (${photoItems.length}/${photoLimit})` })
                : uploadLoading
                  ? t('clientProfile.uploading', { defaultValue: 'Uploading...' })
                  : t('clientProfile.uploadPhoto', 'Upload Photo')}
          </Button>
        </label>
      </Box>
      
      <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
        {photosLoading ? (
          <LoadingState label={t('clientProfile.loadingGallery', { defaultValue: 'Loading gallery...' })} />
        ) : photosError ? (
          <ErrorState error={photosError as any} onRetry={onPhotosRefetch} />
        ) : !photoItems.length ? (
          <EmptyState
            title={t('clientProfile.noPhotosYet', { defaultValue: 'No photos yet' })}
            description={t('clientProfile.noPhotosDescription', { 
              defaultValue: `Upload your first photo to get started. Maximum ${photoLimit} photos allowed.` 
            })}
            icon="🖼️"
          />
        ) : (
          <>
            {reachedLimit && (
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                {t('clientProfile.limitReachedAlert', { 
                  defaultValue: `You have reached the photo limit (${photoLimit} photos). Remove some photos to upload new ones.` 
                })}
              </Alert>
            )}
            <MasterGalleryGrid
              items={photoItems.map((f: any) => ({
                ...f,
                path: f.path ?? f.url,
              }))}
              avatarFileId={avatarFileId}
              busyId={busyFileId}
              onSetAvatar={onSetAvatar}
              onRemove={onRemovePhoto}
              max={photoLimit}
            />
          </>
        )}
      </Box>
    </Paper>
  );
}
