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

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function toErrorMessage(e: unknown): string | undefined {
  if (!isRecord(e)) return undefined;
  const data = isRecord(e.data) ? e.data : undefined;
  return (
    (typeof data?.message === 'string' ? data.message : undefined) ??
    (typeof e.message === 'string' ? e.message : undefined)
  );
}

export function useClientProfile() {
  const { t } = useTranslation();
  const me = useAuthMeQuery();
  const statusQuery = usePhoneVerificationStatusQuery(undefined, { skip: !me.isSuccess });
  const [upload, uploadState] = useFilesUploadMutation();
  const [setAvatar, setAvatarState] = useUsersSetAvatarMutation();
  const photos = useClientsMyPhotosQuery();
  const [removePhoto, removePhotoState] = useClientsRemovePhotoMutation();

  const user = me.data ?? null;

  const statusRaw = statusQuery.data;
  const statusVerified =
    (isRecord(statusRaw) &&
      typeof statusRaw.phoneVerified === 'boolean' &&
      statusRaw.phoneVerified) ||
    (isRecord(statusRaw) &&
      isRecord(statusRaw.data) &&
      typeof statusRaw.data.phoneVerified === 'boolean' &&
      statusRaw.data.phoneVerified) ||
    false;

  const phoneVerified = !!(isRecord(user) && user.phoneVerified === true) || statusVerified;
  const isVerified = Boolean(isRecord(user) && user.isVerified === true);
  // Для клиента используем только avatarFile пользователя (не masterProfile)
  const avatarPath =
    isRecord(user) &&
    isRecord(user.avatarFile) &&
    typeof user.avatarFile.path === 'string'
      ? user.avatarFile.path
      : undefined;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : null;

  // Данные галереи фото
  const avatarFileId = photos.data?.avatarFileId ?? null;
  const photoItems = Array.isArray(photos.data?.items) ? photos.data.items : [];
  const reachedLimit = photoItems.length >= CLIENT_PHOTO_LIMIT;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isVerified) {
      toast.error(t('clientProfile.uploadDisabledVerification'));
      e.target.value = '';
      return;
    }
    // Проверка типа файла
    if (!file.type.startsWith('image/')) {
      toast.error(t('clientProfile.invalidFileType'));
      e.target.value = '';
      return;
    }

    // Проверка размера (макс 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('clientProfile.fileTooLarge'));
      e.target.value = '';
      return;
    }

    // Проверка лимита фото
    if (reachedLimit) {
      toast.error(t('clientProfile.photoLimitReached', { current: photoItems.length, limit: CLIENT_PHOTO_LIMIT }));
      e.target.value = '';
      return;
    }

    try {
      // 1. Загружаем файл на сервер (добавится в галерею через files.service addToClientGalleryIfPossible)
      await upload({ file }).unwrap();
      toast.success(t('clientProfile.photoUploaded'));

      // 2. Обновляем галерею и профиль; аватар задаётся только через My Photo Gallery (set/remove)
      await photos.refetch();
      await me.refetch();
    } catch (err: unknown) {
      console.error('Upload error:', err);
      toast.error(toErrorMessage(err) ?? t('clientProfile.uploadFailed'));
    } finally {
      e.target.value = '';
    }
  };

  const handleSetAvatar = async (fileId: string) => {
    try {
      await setAvatar({ fileId }).unwrap();
      toast.success(t('clientProfile.avatarUpdated'));
      await photos.refetch();
      await me.refetch();
    } catch (e: unknown) {
      toast.error(toErrorMessage(e) ?? t('clientProfile.failedToSetAvatar'));
    }
  };

  const handleRemovePhoto = async (fileId: string) => {
    try {
      await removePhoto({ fileId }).unwrap();
      toast.success(t('clientProfile.photoRemoved'));
      await photos.refetch();
      // Если удалили аватар, обновляем данные пользователя
      if (fileId === avatarFileId) {
        await me.refetch();
      }
    } catch (e: unknown) {
      toast.error(toErrorMessage(e) ?? t('clientProfile.failedToRemovePhoto'));
    }
  };

  const handlePhoneVerified = () => {
    toast.success(t('clientProfile.phoneVerifiedSuccess'));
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
    busyFileId: (setAvatarState.isLoading ? setAvatarState.originalArgs?.fileId : null) ??
      (removePhotoState.isLoading ? removePhotoState.originalArgs?.fileId : null) ??
      null,
    handleFileUpload,
    handleSetAvatar,
    handleRemovePhoto,
    handlePhoneVerified,
    handlePhoneAlreadyVerified,
  };
}
