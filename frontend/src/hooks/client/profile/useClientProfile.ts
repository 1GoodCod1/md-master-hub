import React from 'react';
import { useAuthMeQuery } from '@/features/auth/authApi';
import { usePhoneVerificationStatusQuery } from '@/features/security/securityApi';
import { useFilesUploadMutation } from '@/features/files/filesApi';
import { useUsersSetAvatarMutation } from '@/features/users/usersApi';
import { useClientsMyPhotosQuery, useClientsRemovePhotoMutation } from '@/features/clients/clientPhotosApi';
import { mediaUrl } from '@/utils/media';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const CLIENT_PHOTO_LIMIT = 2;

export function useClientProfile() {
  const { t } = useTranslation();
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
  const isVerified = Boolean(user?.isVerified);
  // Для клиента используем только avatarFile пользователя (не masterProfile)
  const avatarPath = user?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : null;

  // Данные галереи фото
  const avatarFileId = photos.data?.avatarFileId ?? null;
  const photoItems = Array.isArray(photos.data?.items) ? photos.data.items : [];
  const reachedLimit = photoItems.length >= CLIENT_PHOTO_LIMIT;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isVerified) {
      toast.error(t('clientProfile.uploadDisabledVerification', { defaultValue: 'Verify your phone to add photos to gallery.' }));
      e.target.value = '';
      return;
    }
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

  const handleSetAvatar = async (fileId: string) => {
    try {
      await setAvatar({ fileId }).unwrap();
      toast.success(t('clientProfile.avatarUpdated', { defaultValue: 'Avatar updated successfully' }));
      await photos.refetch();
      await me.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? t('clientProfile.failedToSetAvatar', { defaultValue: 'Failed to set avatar' }));
    }
  };

  const handleRemovePhoto = async (fileId: string) => {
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
  };

  const handlePhoneVerified = () => {
    toast.success(t('clientProfile.phoneVerifiedSuccess', { defaultValue: 'Phone verified successfully!' }));
    me.refetch();
    statusQuery.refetch();
  };

  const handlePhoneAlreadyVerified = () => {
    me.refetch();
    statusQuery.refetch();
  };

  return {
    user,
    phoneVerified,
    isVerified,
    avatarUrl,
    avatarPath,
    avatarFileId,
    photoItems,
    reachedLimit,
    photoLimit: CLIENT_PHOTO_LIMIT,
    isLoading: me.isLoading,
    isError: me.isError,
    error: me.error,
    refetch: me.refetch,
    photosLoading: photos.isLoading,
    photosError: photos.error,
    photosRefetch: photos.refetch,
    uploadLoading: uploadState.isLoading,
    setAvatarLoading: setAvatarState.isLoading,
    removePhotoLoading: removePhotoState.isLoading,
    busyFileId: (setAvatarState.isLoading || removePhotoState.isLoading) 
      ? ((setAvatarState as any)?.originalArgs?.fileId || (removePhotoState as any)?.originalArgs?.fileId || null)
      : null,
    handleFileUpload,
    handleSetAvatar,
    handleRemovePhoto,
    handlePhoneVerified,
    handlePhoneAlreadyVerified,
  };
}
