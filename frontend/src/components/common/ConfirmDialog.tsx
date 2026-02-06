import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'secondary' | 'inherit' | 'error' | 'success' | 'warning' | 'info';
  isLoading?: boolean;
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
        className="max-w-xs"
        onPointerDownOutside={(e) => isLoading && e.preventDefault()}
        onEscapeKeyDown={(e) => isLoading && e.preventDefault()}
      >
        <DialogHeader className="gap-1 pb-0">
          <DialogTitle className="font-extrabold">{title}</DialogTitle>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </DialogHeader>
        <DialogFooter className="gap-2 px-0 pb-0 pt-4 sm:justify-end">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={Boolean(isLoading)}
          >
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            className={confirmClassName}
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
