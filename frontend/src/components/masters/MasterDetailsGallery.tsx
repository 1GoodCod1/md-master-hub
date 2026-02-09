import { useTranslation } from 'react-i18next';
import { Images } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LazyImage } from '@/components/ui/LazyImage';
import { ErrorState } from '@/components/common/States';
import { mediaUrl } from '@/utils/media';

interface MasterDetailsGalleryProps {
  photos: any[];
  isLoading: boolean;
  isError: boolean;
  error: any;
  onRetry: () => void;
}

export const MasterDetailsGallery = ({
  photos,
  isLoading,
  isError,
  error,
  onRetry,
}: MasterDetailsGalleryProps) => {
  const { t } = useTranslation();

  return (
    <Card className="bg-card border-2 border-[#f5f4eb] dark:border-white/[0.08] shadow-xl shadow-amber-900/20 dark:shadow-none">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
            <Images className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>{t('masterDetails.gallery')}</CardTitle>
            <CardDescription>
              {t('masterDetails.gallerySubtitle', { count: photos.length })}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground">{t('masterDetails.loadingPhotos')}</p>
        ) : isError ? (
          <ErrorState error={error} onRetry={onRetry} />
        ) : !photos.length ? (
          <div className="h-48 rounded-xl border-2 border-dashed border-[#f5f4eb] dark:border-white/10 bg-amber-100/50 dark:bg-white/[0.03] flex items-center justify-center">
            <p className="text-muted-foreground">{t('masterDetails.noPhotosYet')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((f: any) => {
              const src = mediaUrl(f.path ?? f.url);
              return (
                <Card
                  key={f.id}
                  className="overflow-hidden border border-[#f5f4eb] dark:border-white/[0.08] transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 hover:border-[#e8e6dd] dark:hover:border-amber-500/40 cursor-pointer"
                  onClick={() => window.open(src, '_blank')}
                >
                  <LazyImage
                    src={src}
                    alt={f.filename ?? 'photo'}
                    objectFit="cover"
                    skeletonHeight={180}
                    style={{ height: 180, width: '100%' }}
                  />
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
