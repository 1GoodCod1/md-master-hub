import React from 'react';
import { CloudUpload, ImageIcon } from 'lucide-react';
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
import type { FileDto } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function FilesPage() {
  const { t } = useTranslation();
  const photos = useMastersMyPhotosQuery();
  const [upload, up] = useFilesUploadMutation();
  const [setAvatar, setAvatarState] = useMastersSetAvatarMutation();
  const [removePhoto, removeState] = useMastersRemovePhotoMutation();

  const plan: TariffPlan = useAppSelector(selectPlan) ?? 'BASIC';
  const isVerified = useAppSelector(selectIsVerified);
  const limit = maxPhotosForPlan(plan);

  const busyId =
    (setAvatarState as { originalArgs?: { fileId?: string } })?.originalArgs?.fileId ??
    (removeState as { originalArgs?: { fileId?: string } })?.originalArgs?.fileId ??
    null;
  const busy = up.isLoading || setAvatarState.isLoading || removeState.isLoading;

  const avatarFileId = photos.data?.avatarFileId ?? null;
  const items = Array.isArray(photos.data?.items) ? photos.data.items : [];
  const reached = items.length >= limit;

  const normalizedItems: FileDto[] = items.map((f: FileDto & { url?: string }) => ({
    ...f,
    path: f.path ?? f.url ?? '',
  }));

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
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'data' in err && (err as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || (err instanceof Error ? err.message : t('files.uploadFailed')));
    } finally {
      e.target.value = '';
    }
  }

  if (photos.isLoading) return <LoadingState />;
  if (photos.isError) return <ErrorState error={photos.error} onRetry={photos.refetch} />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      <PageHeader title={t('files.title')} subtitle={t('files.subtitle', { limit })} />

      <Card className="mb-6 overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <CloudUpload className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
              <h2 className="text-lg font-bold">{t('files.upload')}</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{t('files.uploadSubtitle')}</p>
          </div>
          <Button asChild disabled={up.isLoading || reached || !isVerified} className="border-0 font-semibold bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600">
            <label className="flex cursor-pointer items-center gap-2">
              <CloudUpload className="size-4" />
              {!isVerified
                ? t('files.uploadDisabledVerification')
                : reached
                  ? t('files.limitReachedButton', { current: items.length, limit })
                  : up.isLoading
                    ? t('files.uploadingButton')
                    : t('files.uploadImageButton')}
              <input
                type="file"
                accept="image/*"
                onChange={onPick}
                disabled={!isVerified}
                className="hidden"
              />
            </label>
          </Button>
        </div>
        <CardContent className="px-4 py-4 sm:px-6">
          <Alert className="rounded-lg">
            <AlertDescription className="space-y-1">
              <p>• {t('files.onlyImagesRule')}</p>
              <p>• {t('files.galleryLimitRule', { limit, current: items.length })}</p>
              <p>• {t('files.setAnyPhotoAsAvatarRule')}</p>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
        <div className="flex items-center gap-2 border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <ImageIcon className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
          <div>
            <h2 className="text-lg font-bold">{t('files.myGallery')}</h2>
            <p className="text-sm text-muted-foreground">{t('files.myGallerySubtitle')}</p>
          </div>
        </div>
        <CardContent className="px-4 py-6 sm:px-6">
          {!items.length ? (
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
                } catch (e: unknown) {
                  const msg =
                    e && typeof e === 'object' && 'data' in e && (e as { data?: { message?: string } }).data?.message;
                  toast.error((msg as string) || (e instanceof Error ? e.message : t('files.failedToSetAvatar')));
                }
              }}
              onRemove={async (fileId) => {
                try {
                  await removePhoto({ fileId }).unwrap();
                  toast.success(t('files.removeFromGallery'));
                  photos.refetch();
                } catch (e: unknown) {
                  const msg =
                    e && typeof e === 'object' && 'data' in e && (e as { data?: { message?: string } }).data?.message;
                  toast.error((msg as string) || (e instanceof Error ? e.message : t('files.failedToRemovePhoto')));
                }
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
