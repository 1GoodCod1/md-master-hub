import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'secondary' | 'inherit' | 'error' | 'success' | 'warning' | 'info';
  isLoading?: boolean;
  contentClassName?: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { t } = useTranslation();
  const {
    open,
    title,
    description,
    confirmText = t('common.confirm'),
    cancelText = t('common.cancel'),
    confirmColor = 'primary',
    isLoading,
    contentClassName,
    onClose,
    onConfirm,
  } = props;

  const confirmVariant =
    confirmColor === 'error' ? 'destructive' : 'default';
  const confirmClassName =
    confirmColor === 'warning'
      ? 'bg-amber-600 hover:bg-amber-700'
      : confirmColor === 'success'
        ? 'bg-green-600 hover:bg-green-700'
        : undefined;

  const handleOpenChange = (v: boolean) => {
    if (!v && !isLoading) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn('max-w-[calc(100vw-2rem)] sm:max-w-md min-w-0', contentClassName)}
        onPointerDownOutside={(e) => isLoading && e.preventDefault()}
        onEscapeKeyDown={(e) => isLoading && e.preventDefault()}
      >
        <DialogHeader className="gap-2 pb-0 pr-8">
          <DialogTitle className="font-extrabold break-words min-w-0">
            {title}
          </DialogTitle>
          {description && (
            <p className="text-sm text-muted-foreground break-words min-w-0 leading-relaxed">
              {description}
            </p>
          )}
        </DialogHeader>
        <DialogFooter className="gap-2 px-0 pb-0 pt-4 sm:justify-end flex-shrink-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={Boolean(isLoading)}
            className="min-w-0 shrink-0"
          >
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            className={cn(confirmClassName, 'min-w-0')}
            onClick={onConfirm}
            disabled={Boolean(isLoading)}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
