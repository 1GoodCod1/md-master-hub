import { useTranslation } from 'react-i18next';
import { Star, Paperclip, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface ReviewModalProps {
  isOpen: boolean;
  masterName: string;
  rating: number;
  comment: string;
  photos: File[];
  isLoading: boolean;
  onClose: () => void;
  onRatingChange: (rating: number) => void;
  onCommentChange: (comment: string) => void;
  onPhotosChange: (photos: File[]) => void;
  onSubmit: () => void;
}

export default function ReviewModal({
  isOpen,
  masterName,
  rating,
  comment,
  photos,
  isLoading,
  onClose,
  onRatingChange,
  onCommentChange,
  onPhotosChange,
  onSubmit,
}: ReviewModalProps) {
  const { t } = useTranslation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    const left = 5 - photos.length;
    if (left <= 0) return;
    onPhotosChange([...photos, ...list.slice(0, left)]);
    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold">
            {t('reviews.leaveReview')} — {masterName}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6 pt-2">
          <div>
            <Label className="mb-1.5 block text-sm text-muted-foreground">
              {t('reviews.rating')}
            </Label>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring"
                  onClick={() => onRatingChange(v)}
                  aria-label={`${v} star${v > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`size-8 ${v <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="review-comment" className="text-sm text-muted-foreground">
              {t('reviews.comment')}
            </Label>
            <Textarea
              id="review-comment"
              rows={3}
              placeholder={t('reviews.commentPlaceholder')}
              value={comment}
              onChange={(e) => onCommentChange(e.target.value)}
              className="resize-none"
            />
          </div>

          <div>
            <input
              id="review-photos"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={photos.length >= 5}
              className="gap-1.5 border-border text-muted-foreground hover:border-primary hover:bg-primary/5 hover:text-primary"
              asChild={photos.length < 5}
            >
              {photos.length < 5 ? (
                <label htmlFor="review-photos" className="cursor-pointer">
                  <Paperclip className="size-4" />
                  {t('reviews.addPhotos')} ({photos.length}/5)
                </label>
              ) : (
                <span>
                  <Paperclip className="size-4" />
                  {t('reviews.addPhotos')} (5/5)
                </span>
              )}
            </Button>
            {photos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {photos.map((f, i) => (
                  <div
                    key={i}
                    className="relative size-14 overflow-hidden rounded-md border border-border"
                  >
                    <img
                      src={URL.createObjectURL(f)}
                      alt=""
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(i)}
                      className="absolute right-0 top-0 flex size-6 items-center justify-center bg-black/50 text-white hover:bg-black/70"
                      aria-label={t('common.delete')}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-4">
          <Button variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={onSubmit} disabled={isLoading}>
            {isLoading ? t('common.loading') : t('reviews.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
