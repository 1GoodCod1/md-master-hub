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
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <PageHeader
        title={t('clientProfile.title')}
        subtitle={t('clientProfile.subtitle')}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <AvatarSection avatarUrl={avatarUrl} avatarPath={avatarPath} />
        </div>
        <div className="md:col-span-7">
          <AccountInfoSection
            user={user}
            phoneVerified={phoneVerified}
            onPhoneVerified={handlePhoneVerified}
            onPhoneAlreadyVerified={handlePhoneAlreadyVerified}
          />
        </div>
      </div>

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
    </div>
  );
}

export default ClientProfilePage;
