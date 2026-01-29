import { Container, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useClientProfile } from '@/hooks/client/profile/useClientProfile';
import AvatarSection from '@/components/client/profile/AvatarSection';
import AccountInfoSection from '@/components/client/profile/AccountInfoSection';
import PhotoGallerySection from '@/components/client/profile/PhotoGallerySection';

function ClientProfilePage() {
  const { t } = useTranslation();
  const {
    user,
    phoneVerified,
    isVerified,
    avatarUrl,
    avatarPath,
    avatarFileId,
    photoItems,
    reachedLimit,
    photoLimit,
    isLoading,
    isError,
    error,
    refetch,
    photosLoading,
    photosError,
    photosRefetch,
    uploadLoading,
    setAvatarLoading,
    removePhotoLoading,
    busyFileId,
    handleFileUpload,
    handleSetAvatar,
    handleRemovePhoto,
    handlePhoneVerified,
    handlePhoneAlreadyVerified,
  } = useClientProfile();

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientProfile.title', 'My Profile')}
        subtitle={t('clientProfile.subtitle', 'Manage your profile and avatar')}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <AvatarSection avatarUrl={avatarUrl} avatarPath={avatarPath} />
        </Grid>

        <Grid item xs={12} md={7}>
          <AccountInfoSection
            user={user}
            phoneVerified={phoneVerified}
            onPhoneVerified={handlePhoneVerified}
            onPhoneAlreadyVerified={handlePhoneAlreadyVerified}
          />
        </Grid>
      </Grid>

      <PhotoGallerySection
        photoItems={photoItems}
        avatarFileId={avatarFileId}
        reachedLimit={reachedLimit}
        photoLimit={photoLimit}
        isVerified={isVerified}
        uploadLoading={uploadLoading}
        setAvatarLoading={setAvatarLoading}
        removePhotoLoading={removePhotoLoading}
        busyFileId={busyFileId}
        photosLoading={photosLoading}
        photosError={photosError}
        onFileUpload={handleFileUpload}
        onSetAvatar={handleSetAvatar}
        onRemovePhoto={handleRemovePhoto}
        onPhotosRefetch={photosRefetch}
      />
    </Container>
  );
}

export default ClientProfilePage;
