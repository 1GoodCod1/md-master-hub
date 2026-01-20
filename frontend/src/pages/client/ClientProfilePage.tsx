import React from 'react';
import {
  Container,
  Box,
  Typography,
  Avatar,
  Button,
  Stack,
  useTheme,
  Card,
  CardContent,
  Divider,
  Grid,
  Paper,
  Alert,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAuthMeQuery } from '@/features/auth/authApi';
import { usePhoneVerificationStatusQuery } from '@/features/security/securityApi';
import { useFilesUploadMutation } from '@/features/files/filesApi';
import { useUsersSetAvatarMutation } from '@/features/users/usersApi';
import { useClientsMyPhotosQuery, useClientsRemovePhotoMutation } from '@/features/clients/clientPhotosApi';
import { MasterGalleryGrid } from '@/components/ui/MasterGalleryGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { mediaUrl } from '@/utils/media';
import toast from 'react-hot-toast';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BadgeIcon from '@mui/icons-material/Badge';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import VerifiedIcon from '@mui/icons-material/Verified';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PhoneVerification } from '@/components/security/PhoneVerification';

function ClientProfilePage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const me = useAuthMeQuery();
  const statusQuery = usePhoneVerificationStatusQuery(undefined, { skip: !me.isSuccess });
  const [upload, uploadState] = useFilesUploadMutation();
  const [setAvatar, setAvatarState] = useUsersSetAvatarMutation();
  const photos = useClientsMyPhotosQuery();
  const [removePhoto, removePhotoState] = useClientsRemovePhotoMutation();

  // Unwrap: API returns { data: { user } } from TransformInterceptor
  const raw = me.data?.data ?? me.data;
  const user = raw?.user ?? raw;
  // status returns { data: { phoneVerified } } from TransformInterceptor
  const statusVerified = statusQuery.data?.data?.phoneVerified === true || statusQuery.data?.phoneVerified === true;
  const phoneVerified = !!(user?.phoneVerified === true || statusVerified);
  // Для клиента используем только avatarFile пользователя (не masterProfile)
  const avatarPath = user?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : null;

  // Данные галереи фото
  const CLIENT_PHOTO_LIMIT = 2;
  const avatarFileId = photos.data?.avatarFileId ?? null;
  const photoItems = Array.isArray(photos.data?.items) ? photos.data.items : [];
  const reachedLimit = photoItems.length >= CLIENT_PHOTO_LIMIT;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Проверка типа файла
    if (!file.type.startsWith('image/')) {
      toast.error(t('clientProfile.invalidFileType', { defaultValue: 'Please upload an image file' }));
      e.target.value = '';
      return;
    }

    // Проверка размера (макс 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('clientProfile.fileTooLarge', { defaultValue: 'Image size must be less than 5MB' }));
      e.target.value = '';
      return;
    }

    // Проверка лимита фото
    if (reachedLimit) {
      toast.error(t('clientProfile.photoLimitReached', { 
        defaultValue: `Photo limit reached (${photoItems.length}/${CLIENT_PHOTO_LIMIT}). Maximum 10 photos allowed.` 
      }));
      e.target.value = '';
      return;
    }

    try {
      // 1. Загружаем файл на сервер (добавится в галерею через files.service addToClientGalleryIfPossible)
      await upload({ file }).unwrap();
      toast.success(t('clientProfile.photoUploaded', { defaultValue: 'Photo uploaded successfully' }));

      // 2. Обновляем галерею и профиль; аватар задаётся только через My Photo Gallery (set/remove)
      await photos.refetch();
      await me.refetch();
    } catch (err: any) {
      console.error('Upload error:', err);
      toast.error(err?.data?.message ?? err?.message ?? t('clientProfile.uploadFailed', { defaultValue: 'Failed to upload photo' }));
    } finally {
      e.target.value = '';
    }
  };

  if (me.isLoading) return <LoadingState />;
  if (me.isError) return <ErrorState error={me.error} onRetry={me.refetch} />;

  const hasAvatar = !!avatarUrl;
  const avatarSize = hasAvatar ? 240 : 140;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientProfile.title', 'My Profile')}
        subtitle={t('clientProfile.subtitle', 'Manage your profile and avatar')}
      />

      <Grid container spacing={3}>
        {/* Avatar Section */}
        <Grid item xs={12} md={5}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: isDark
                  ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                  : '0 8px 24px rgba(0, 0, 0, 0.12)',
              },
            }}
          >
            <CardContent
              sx={{
                p: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 320,
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  transition: 'all 0.3s ease',
                }}
              >
                <Avatar
                  key={avatarPath || 'no-avatar'}
                  src={avatarUrl || undefined}
                  sx={{
                    width: avatarSize,
                    height: avatarSize,
                    borderRadius: '50%',
                    background: avatarUrl
                      ? 'transparent'
                      : isDark
                      ? 'linear-gradient(135deg, rgba(255, 138, 80, 0.2) 0%, rgba(74, 144, 226, 0.2) 100%)'
                      : 'linear-gradient(135deg, rgba(74, 144, 226, 0.15) 0%, rgba(93, 173, 226, 0.15) 100%)',
                    fontSize: hasAvatar ? '4rem' : '3rem',
                    fontWeight: 700,
                    border: hasAvatar ? '4px solid' : 'none',
                    borderColor: hasAvatar
                      ? isDark
                        ? 'rgba(255, 138, 80, 0.3)'
                        : 'rgba(74, 144, 226, 0.3)'
                      : 'transparent',
                    boxShadow: hasAvatar
                      ? isDark
                        ? '0 8px 32px rgba(255, 138, 80, 0.25)'
                        : '0 8px 32px rgba(74, 144, 226, 0.25)'
                      : '0 4px 16px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease',
                    '& img': {
                      objectFit: 'cover',
                    },
                    '&:hover': hasAvatar
                      ? {
                          transform: 'scale(1.05)',
                          boxShadow: isDark
                            ? '0 12px 40px rgba(255, 138, 80, 0.35)'
                            : '0 12px 40px rgba(74, 144, 226, 0.35)',
                        }
                      : {},
                  }}
                >
                  {!avatarUrl && 'C'}
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Information Section */}
        <Grid item xs={12} md={7}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: isDark
                  ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                  : '0 8px 24px rgba(0, 0, 0, 0.12)',
              },
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 3,
                  color: 'text.primary',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <BadgeIcon sx={{ fontSize: 24, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                {t('clientProfile.accountInfo', 'Account Information')}
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <EmailIcon
                      sx={{
                        fontSize: 20,
                        color: isDark ? '#ff8a50' : '#4A90E2',
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {t('clientProfile.email', 'Email')}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      pl: 4.5,
                    }}
                  >
                    {user?.email || '—'}
                  </Typography>
                </Box>

                <Divider sx={{ borderColor: 'divider' }} />

                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <PhoneIcon
                      sx={{
                        fontSize: 20,
                        color: isDark ? '#ff8a50' : '#4A90E2',
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {t('clientProfile.phone', 'Phone')}
                    </Typography>
                    {phoneVerified && (
                      <VerifiedIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    )}
                  </Stack>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      pl: 4.5,
                    }}
                  >
                    {user?.phone || '—'}
                  </Typography>

                  {phoneVerified ? (
                    <Alert
                      severity="success"
                      icon={<VerifiedIcon />}
                      sx={{ mt: 2, pl: 4.5, borderRadius: 2 }}
                    >
                      {t('clientProfile.youAreVerified', { defaultValue: 'Success! You are verified.' })}
                    </Alert>
                  ) : (
                    <Box sx={{ mt: 2, pl: 4.5 }}>
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        {t('clientProfile.phoneNotVerified', { defaultValue: 'Phone not verified. Verify for better security!' })}
                      </Alert>
                      <PhoneVerification
                        onVerified={() => {
                          toast.success(t('clientProfile.phoneVerifiedSuccess', { defaultValue: 'Phone verified successfully!' }));
                          me.refetch();
                          statusQuery.refetch();
                        }}
                        onAlreadyVerified={() => {
                          me.refetch();
                          statusQuery.refetch();
                        }}
                      />
                    </Box>
                  )}
                </Box>

                <Divider sx={{ borderColor: 'divider' }} />

                <Box>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <PersonIcon
                      sx={{
                        fontSize: 20,
                        color: isDark ? '#ff8a50' : '#4A90E2',
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {t('clientProfile.role', 'Role')}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      pl: 4.5,
                    }}
                  >
                    {user?.role || 'CLIENT'}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Photo Gallery Section */}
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
                  defaultValue: `Manage your photos (${photoItems.length}/${CLIENT_PHOTO_LIMIT})`,
                })}
              </Typography>
            </Box>
          </Box>
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="gallery-photo-upload"
            type="file"
            onChange={handleFileUpload}
            disabled={uploadState.isLoading || reachedLimit}
          />
          <label htmlFor="gallery-photo-upload">
            <Button
              component="span"
              variant="contained"
              size="medium"
              startIcon={<PhotoCameraIcon />}
              disabled={uploadState.isLoading || reachedLimit}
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
              {reachedLimit
                ? t('clientProfile.limitReached', { defaultValue: `Limit reached (${photoItems.length}/${CLIENT_PHOTO_LIMIT})` })
                : uploadState.isLoading
                ? t('clientProfile.uploading', { defaultValue: 'Uploading...' })
                : t('clientProfile.uploadPhoto', 'Upload Photo')}
            </Button>
          </label>
        </Box>
        
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {photos.isLoading ? (
            <LoadingState label={t('clientProfile.loadingGallery', { defaultValue: 'Loading gallery...' })} />
          ) : photos.isError ? (
            <ErrorState error={photos.error as any} onRetry={photos.refetch} />
          ) : !photoItems.length ? (
            <EmptyState
              title={t('clientProfile.noPhotosYet', { defaultValue: 'No photos yet' })}
              description={t('clientProfile.noPhotosDescription', { 
                defaultValue: `Upload your first photo to get started. Maximum ${CLIENT_PHOTO_LIMIT} photos allowed.` 
              })}
              icon="🖼️"
            />
          ) : (
            <>
              {reachedLimit && (
                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                  {t('clientProfile.limitReachedAlert', { 
                    defaultValue: `You have reached the photo limit (${CLIENT_PHOTO_LIMIT} photos). Remove some photos to upload new ones.` 
                  })}
                </Alert>
              )}
              <MasterGalleryGrid
                items={photoItems.map((f: any) => ({
                  ...f,
                  path: f.path ?? f.url,
                }))}
                avatarFileId={avatarFileId}
                busyId={(setAvatarState.isLoading || removePhotoState.isLoading) 
                  ? ((setAvatarState as any)?.originalArgs?.fileId || (removePhotoState as any)?.originalArgs?.fileId || null)
                  : null}
                onSetAvatar={async (fileId) => {
                  try {
                    await setAvatar({ fileId }).unwrap();
                    toast.success(t('clientProfile.avatarUpdated', { defaultValue: 'Avatar updated successfully' }));
                    await photos.refetch();
                    await me.refetch();
                  } catch (e: any) {
                    toast.error(e?.data?.message ?? e?.message ?? t('clientProfile.failedToSetAvatar', { defaultValue: 'Failed to set avatar' }));
                  }
                }}
                onRemove={async (fileId) => {
                  try {
                    await removePhoto({ fileId }).unwrap();
                    toast.success(t('clientProfile.photoRemoved', { defaultValue: 'Photo removed from gallery' }));
                    await photos.refetch();
                    // Если удалили аватар, обновляем данные пользователя
                    if (fileId === avatarFileId) {
                      await me.refetch();
                    }
                  } catch (e: any) {
                    toast.error(e?.data?.message ?? e?.message ?? t('clientProfile.failedToRemovePhoto', { defaultValue: 'Failed to remove photo' }));
                  }
                }}
                max={CLIENT_PHOTO_LIMIT}
              />
            </>
          )}
        </Box>
      </Paper>
    </Container>
  );
}

export default ClientProfilePage;
