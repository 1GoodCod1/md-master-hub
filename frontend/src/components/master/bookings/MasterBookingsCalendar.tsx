import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { addDays, format, isSameDay } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatTimeOnly } from '@/utils/date';
import { getBookingStatusChipColor } from '@/utils/statusColors';
import { cn } from '@/lib/utils';

export interface BookingItem {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  clientName?: string | null;
  clientPhone?: string;
  notes?: string | null;
  leadId?: string | null;
}

interface MasterBookingsCalendarProps {
  bookings: BookingItem[];
  weekStart: Date;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  locale: string;
  onStatusChange?: (bookingId: string, status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') => void;
  isUpdating?: boolean;
}

function bookingBadgeClass(status: string): string {
  const color = getBookingStatusChipColor(status);
  switch (color) {
    case 'warning':
      return 'border-amber-500/70 bg-amber-500/15 text-amber-700 dark:text-amber-400';
    case 'info':
      return 'bg-blue-600 text-white';
    case 'success':
      return 'bg-green-600 text-white';
    case 'error':
      return 'bg-destructive/15 text-destructive border border-destructive/30';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function MasterBookingsCalendar({
  bookings,
  weekStart,
  onPrevWeek,
  onNextWeek,
  locale,
  onStatusChange,
  isUpdating,
}: MasterBookingsCalendarProps) {
  const { t } = useTranslation();
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [weekStart]);

  const bookingsByDay = useMemo(() => {
    const map = new Map<string, BookingItem[]>();
    for (const d of days) {
      const key = format(d, 'yyyy-MM-dd');
      map.set(
        key,
        bookings.filter((b) => isSameDay(new Date(b.startTime), d)),
      );
    }
    return map;
  }, [bookings, days]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={onPrevWeek} aria-label={t('common.prev')}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-sm font-medium min-w-[180px] text-center">
            {format(weekStart, 'd MMM')} — {format(addDays(weekStart, 6), 'd MMM yyyy')}
          </span>
          <Button variant="outline" size="icon" onClick={onNextWeek} aria-label={t('common.next')}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayBookings = bookingsByDay.get(key) ?? [];
          const isToday = isSameDay(day, new Date());

          return (
            <Card
              key={key}
              className={cn(
                'border-border dark:border-white/[0.08] overflow-hidden',
                isToday && 'ring-1 ring-amber-500/50',
              )}
            >
              <div className="px-3 py-2 border-b border-border bg-muted/30 dark:bg-white/[0.06]">
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <CalendarDays className="size-4 text-amber-600 dark:text-amber-500" />
                  {day.toLocaleDateString(locale, { weekday: 'short', day: 'numeric' })}
                </div>
              </div>
              <CardContent className="p-2 min-h-[120px]">
                {dayBookings.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    {t('bookings.noBookingsThisDay', 'No bookings')}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {dayBookings.map((booking) => {
                      const start = new Date(booking.startTime);
                      const end = new Date(booking.endTime);
                      return (
                        <li
                          key={booking.id}
                          className="rounded-lg border border-border dark:border-white/10 p-2 bg-card text-xs space-y-1"
                        >
                          <div className="font-medium">
                            {formatTimeOnly(start, locale)} — {formatTimeOnly(end, locale)}
                          </div>
                          <div className="text-muted-foreground truncate">
                            {booking.clientName || booking.clientPhone}
                          </div>
                          <Badge
                            variant="outline"
                            className={cn('text-[10px] px-1.5 py-0', bookingBadgeClass(booking.status))}
                          >
                            {t(`bookings.status.${booking.status}`)}
                          </Badge>
                          {onStatusChange && booking.status === 'PENDING' && (
                            <div className="flex gap-1 mt-1">
                              <Button
                                size="sm"
                                variant="default"
                                className="h-6 text-[10px] bg-green-600 hover:bg-green-700"
                                onClick={() => onStatusChange(booking.id, 'CONFIRMED')}
                                disabled={isUpdating}
                              >
                                {t('bookings.confirm')}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="h-6 text-[10px]"
                                onClick={() => onStatusChange(booking.id, 'CANCELLED')}
                                disabled={isUpdating}
                              >
                                {t('bookings.cancel')}
                              </Button>
                            </div>
                          )}
                          {onStatusChange && booking.status === 'CONFIRMED' && (
                            <div className="flex gap-1 mt-1">
                              <Button
                                size="sm"
                                variant="default"
                                className="h-6 text-[10px] flex-1 bg-green-600 hover:bg-green-700"
                                onClick={() => onStatusChange(booking.id, 'COMPLETED')}
                                disabled={isUpdating}
                              >
                                {t('bookings.markCompleted')}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="h-6 text-[10px]"
                                onClick={() => onStatusChange(booking.id, 'CANCELLED')}
                                disabled={isUpdating}
                              >
                                {t('bookings.cancel')}
                              </Button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
