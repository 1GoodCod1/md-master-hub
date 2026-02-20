import { useTranslation } from 'react-i18next';
import { CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  unread: number;
  totalCount: number;
  onMarkAllRead: () => void;
  onClearAll: () => void;
};

export function NotificationMenuHeader({
  unread,
  totalCount,
  onMarkAllRead,
  onClearAll,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-border/50">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-foreground tracking-tight">
          {t('notifications.title')}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {unread > 0
            ? `${unread} ${t('notifications.unread')}`
            : t('notifications.allCaughtUp')}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          onClick={onMarkAllRead}
          disabled={totalCount === 0}
          title={t('notifications.markAllRead')}
        >
          <CheckCheck className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
          onClick={onClearAll}
          disabled={totalCount === 0}
          title={t('notifications.clearAll')}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
