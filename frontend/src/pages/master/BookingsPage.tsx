import { useState } from 'react';
import { CalendarDays, CheckCircle, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useBookingsForMasterQuery, useBookingsUpdateStatusMutation } from '@/features/bookings/bookingsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { BOOKING_STATUS_OPTIONS, type BookingStatus } from '@/types/bookings';
import { formatDateShort, formatTimeOnly, getLocaleFromLanguage } from '@/utils/date';
import { getBookingStatusChipColor } from '@/utils/statusColors';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

function bookingBadgeVariant(
  color: 'warning' | 'info' | 'success' | 'error' | 'default',
): { variant: 'default' | 'secondary' | 'destructive' | 'outline'; className?: string } {
  switch (color) {
    case 'warning':
      return { variant: 'secondary', className: 'border-amber-500/70 bg-amber-500/15 text-amber-700 dark:text-amber-400' };
    case 'info':
      return { variant: 'default', className: 'bg-blue-600 hover:bg-blue-700' };
    case 'success':
      return { variant: 'default', className: 'bg-green-600 hover:bg-green-700' };
    case 'error':
      return { variant: 'destructive' };
    default:
      return { variant: 'secondary' };
  }
}

export default function BookingsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as { data?: { id?: string }; id?: string })?.data?.id ?? (myProfile.data as { id?: string })?.id ?? null;

  const bookings = useBookingsForMasterQuery(
    { masterId: masterId ?? '', status: statusFilter || undefined },
    { skip: !masterId },
  );

  const [updateStatus, updateState] = useBookingsUpdateStatusMutation();

  interface BookingItem {
    id: string;
    startTime: string;
    endTime: string;
    status: string;
    clientName?: string;
    clientPhone?: string;
    notes?: string;
  }
  const raw = bookings.data as { data?: BookingItem[] } | BookingItem[] | undefined;
  const list: BookingItem[] = Array.isArray(raw) ? raw : raw?.data ?? [];

  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await updateStatus({ id: bookingId, status: newStatus }).unwrap();
      toast.success(t('bookings.statusUpdated'));
    } catch (error: unknown) {
      const msg = error && typeof error === 'object' && 'data' in error && (error as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || (error instanceof Error ? error.message : t('bookings.updateFailed')));
    }
  };

  if (myProfile.isLoading) return <CardsSkeleton count={5} />;
  if (myProfile.isError) return <ErrorState error={myProfile.error as Error} onRetry={myProfile.refetch} />;
  if (!masterId) return <ErrorState error={new Error('Master profile not found')} onRetry={() => {}} />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      <PageHeader title={t('bookings.myBookings')} subtitle={t('bookings.manageBookings')} />

      <Card className="mb-6 border-border dark:border-white/[0.08] p-4">
        <div className="flex items-center gap-3">
          <Label htmlFor="booking-status-filter">{t('bookings.filterByStatus')}</Label>
          <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? '' : v)}>
            <SelectTrigger id="booking-status-filter" className="min-w-[200px]">
              <SelectValue placeholder={t('common.all')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')}</SelectItem>
              {BOOKING_STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {t(`bookings.status.${s}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {bookings.isLoading ? (
        <CardsSkeleton count={5} />
      ) : bookings.isError ? (
        <ErrorState error={bookings.error as Error} onRetry={bookings.refetch} />
      ) : list.length === 0 ? (
        <Card className="border-border dark:border-white/[0.08] p-8 text-center">
          <CardContent className="p-0">
            <p className="text-lg font-semibold text-muted-foreground">{t('bookings.noBookings')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {list.map((booking: BookingItem) => {
            const startTime = new Date(booking.startTime);
            const endTime = new Date(booking.endTime);
            const chipColor = getBookingStatusChipColor(booking.status);
            const badgeProps = bookingBadgeVariant(chipColor);

            return (
              <Card key={booking.id} className="border-border dark:border-white/[0.08]">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <CalendarDays className="size-5 text-amber-600 dark:text-amber-500" />
                        <span className="text-lg font-bold">
                          {formatDateShort(startTime, locale)} {formatTimeOnly(startTime, locale)} — {formatTimeOnly(endTime, locale)}
                        </span>
                        <Badge variant={badgeProps.variant} className={cn('text-xs', badgeProps.className)}>
                          {t(`bookings.status.${booking.status}`)}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        <strong>{t('bookings.client')}:</strong> {booking.clientName || booking.clientPhone}
                      </p>

                      {booking.notes && (
                        <p className="text-sm text-muted-foreground">
                          <strong>{t('bookings.notes')}:</strong> {booking.notes}
                        </p>
                      )}
                    </div>

                    {booking.status === 'PENDING' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleStatusChange(booking.id, 'CONFIRMED')}
                          disabled={updateState.isLoading}
                        >
                          <CheckCircle className="mr-2 size-4" />
                          {t('bookings.confirm')}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, 'CANCELLED')}
                          disabled={updateState.isLoading}
                        >
                          <XCircle className="mr-2 size-4" />
                          {t('bookings.cancel')}
                        </Button>
                      </div>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleStatusChange(booking.id, 'COMPLETED')}
                        disabled={updateState.isLoading}
                      >
                        {t('bookings.markCompleted')}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
