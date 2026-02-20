import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useBookingsCreateMutation, useBookingsAvailableSlotsQuery } from '@/features/bookings/bookingsApi';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface CreateBookingFromLeadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterId: string;
  leadId: string;
  leadClientName?: string | null;
  leadClientPhone?: string;
  onSuccess?: () => void;
}

interface SlotData {
  start?: string;
  end?: string;
  available?: boolean;
}

function formatSlotTime(slot: SlotData): string {
  if (!slot.start) return '--:--';
  const d = new Date(slot.start);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function CreateBookingFromLeadModal({
  open,
  onOpenChange,
  masterId,
  leadId,
  leadClientName,
  leadClientPhone,
  onSuccess,
}: CreateBookingFromLeadModalProps) {
  const { t } = useTranslation();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    new Date().toISOString().split('T')[0],
  );
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [notes, setNotes] = useState('');

  const availableSlots = useBookingsAvailableSlotsQuery(
    { masterId, date: selectedDate },
    { skip: !open || !masterId || !selectedDate },
  );
  const [createBooking, createState] = useBookingsCreateMutation();

  const slots: SlotData[] = availableSlots.data?.data?.slots ?? availableSlots.data?.slots ?? [];

  const handleSubmit = async () => {
    if (!selectedDate || selectedSlotIndex === null) {
      toast.error(t('bookings.selectDateTime'));
      return;
    }
    const slot = slots[selectedSlotIndex];
    if (!slot?.start || !slot?.end) {
      toast.error(t('bookings.selectDateTime'));
      return;
    }

    try {
      await createBooking({
        masterId,
        leadId,
        startTime: new Date(slot.start).toISOString(),
        endTime: new Date(slot.end).toISOString(),
        notes: notes || undefined,
      }).unwrap();
      toast.success(t('bookings.created'));
      onOpenChange(false);
      onSuccess?.();
      setSelectedSlotIndex(null);
      setNotes('');
    } catch (error: unknown) {
      const err = error as { data?: { message?: string }; message?: string };
      toast.error(err?.data?.message || err?.message || t('bookings.createFailed'));
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setSelectedSlotIndex(null);
      setNotes('');
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('bookings.assignTime', 'Assign time')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {(leadClientName || leadClientPhone) && (
            <p className="text-sm text-muted-foreground">
              {t('bookings.client')}: {leadClientName || leadClientPhone}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="modal-booking-date">{t('bookings.selectDate')}</Label>
            <input
              id="modal-booking-date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedSlotIndex(null);
              }}
              min={new Date().toISOString().split('T')[0]}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {selectedDate && (
            <div>
              <Label className="mb-2 block font-semibold">{t('bookings.availableSlots')}</Label>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(slots) &&
                  slots.map((slot: SlotData, index: number) => {
                    const isSelected = selectedSlotIndex === index;
                    const available = slot.available !== false;
                    return (
                      <Badge
                        key={index}
                        variant={isSelected ? 'default' : 'outline'}
                        className={cn(
                          'cursor-pointer transition-all',
                          !available && 'opacity-50 cursor-not-allowed',
                        )}
                        onClick={() => available && setSelectedSlotIndex(index)}
                      >
                        {formatSlotTime(slot)}
                      </Badge>
                    );
                  })}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="modal-booking-notes">{t('bookings.notes')}</Label>
            <Textarea
              id="modal-booking-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('bookings.notesPlaceholder')}
              rows={2}
              className="resize-none"
            />
          </div>
          <Button
            size="lg"
            className="w-full gap-2"
            onClick={handleSubmit}
            disabled={createState.isLoading || !selectedDate || selectedSlotIndex === null}
          >
            <CalendarDays className="h-4 w-4" />
            {createState.isLoading ? t('common.loading') : t('bookings.createBooking')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
