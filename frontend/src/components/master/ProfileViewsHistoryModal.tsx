import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History, CalendarDays, Calendar } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useMastersViewsHistoryQuery } from '@/features/masters/mastersApi';
import { LoadingState } from '@/components/common/States';
import { cn } from '@/lib/utils';

type Period = 'week' | 'month';

interface ProfileViewsHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileViewsHistoryModal({
  open,
  onOpenChange,
}: ProfileViewsHistoryModalProps) {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period>('week');
  const { data, isLoading, isError } = useMastersViewsHistoryQuery(
    { period, limit: 12 },
    { skip: !open },
  );

  const items = Array.isArray(data) ? data : (data as any)?.data ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="size-5" />
            {t('dashboard.viewsHistory.title')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={period === 'week' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriod('week')}
              className="flex items-center gap-1.5"
            >
              <CalendarDays className="size-4" />
              {t('dashboard.viewsHistory.byWeek')}
            </Button>
            <Button
              variant={period === 'month' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriod('month')}
              className="flex items-center gap-1.5"
            >
              <Calendar className="size-4" />
              {t('dashboard.viewsHistory.byMonth')}
            </Button>
          </div>
          {isLoading && (
            <div className="min-h-[200px] flex items-center justify-center">
              <LoadingState label={t('dashboard.loading')} />
            </div>
          )}
          {isError && (
            <p className="text-sm text-destructive">
              {t('dashboard.viewsHistory.error')}
            </p>
          )}
          {!isLoading && !isError && items.length === 0 && (
            <p className="text-sm text-muted-foreground py-8 text-center">
              {t('dashboard.viewsHistory.empty')}
            </p>
          )}
          {!isLoading && !isError && items.length > 0 && (
            <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1">
              {items.map((item: { label: string; views: number }, idx: number) => (
                <div
                  key={idx}
                  className={cn(
                    'flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-2.5',
                  )}
                >
                  <span className="text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-primary">
                    {item.views}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
