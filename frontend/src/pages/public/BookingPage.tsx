import { useState } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, Stack, TextField, Chip, Alert, Fade } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { useMastersByIdQuery } from '@/features/masters/mastersApi';
import { useBookingsCreateMutation, useBookingsAvailableSlotsQuery } from '@/features/bookings/bookingsApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { DetailSkeleton } from '@/components/common/Skeletons';
import toast from 'react-hot-toast';

export default function BookingPage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isAuthed = useAppSelector(selectIsAuthed);
  const slugOrId = slug ?? '';

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [clientPhone, setClientPhone] = useState('');
  const [clientName, setClientName] = useState('');
  const [notes, setNotes] = useState('');

  const master = useMastersByIdQuery({ id: slugOrId } as any, { skip: !slugOrId });
  const [createBooking, createState] = useBookingsCreateMutation();

  const availableSlots = useBookingsAvailableSlotsQuery(
    { masterId: (master.data as any)?.data?.id ?? (master.data as any)?.id ?? '', date: selectedDate },
    { skip: !master.data || !selectedDate }
  );

  if (!slugOrId) return <ErrorState error={{ message: 'Invalid master identifier' } as any} onRetry={() => {}} />;
  if (master.isLoading) return <DetailSkeleton />;
  if (master.isError) return <ErrorState error={master.error as any} onRetry={master.refetch} />;

  const root: any = master.data;
  const m: any = root?.data ?? root;
  const masterId = m?.id;

  const slots = availableSlots.data?.data?.slots ?? availableSlots.data?.slots ?? [];

  const handleBooking = async () => {
    if (!selectedDate || selectedHour === null) {
      toast.error(t('bookings.selectDateTime'));
      return;
    }

    if (!clientPhone) {
      toast.error(t('bookings.phoneRequired'));
      return;
    }

    const startTime = new Date(selectedDate);
    startTime.setHours(selectedHour, 0, 0, 0);
    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 1);

    try {
      await createBooking({
        masterId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        notes: notes || undefined,
        clientPhone,
        clientName: clientName || undefined,
      }).unwrap();

      toast.success(t('bookings.created'));
      navigate(`/masters/${slug}`);
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('bookings.createFailed'));
    }
  };

  return (
    <Fade in timeout={400}>
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('bookings.title')}
        subtitle={t('bookings.subtitle', { name: `${m?.firstName} ${m?.lastName}`.trim() })}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              {t('bookings.selectDateTime')}
            </Typography>

            <Stack spacing={2}>
              <TextField
                fullWidth
                type="date"
                label={t('bookings.selectDate')}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
              />

              {selectedDate && (
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    {t('bookings.availableSlots')}
                  </Typography>
                  <Grid container spacing={1}>
                    {slots.map((slot: any, index: number) => {
                      const slotDate = new Date(slot.start);
                      const hour = slotDate.getHours();
                      const isSelected = selectedHour === hour;

                      return (
                        <Grid item key={index}>
                          <Chip
                            label={`${hour.toString().padStart(2, '0')}:00`}
                            onClick={() => setSelectedHour(hour)}
                            color={isSelected ? 'primary' : 'default'}
                            disabled={!slot.available}
                            variant={isSelected ? 'filled' : 'outlined'}
                          />
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              )}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              {t('bookings.contactInfo')}
            </Typography>

            <Stack spacing={2}>
              <TextField
                fullWidth
                label={t('bookings.phone')}
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                required
                placeholder="+37360000000"
              />

              <TextField
                fullWidth
                label={t('bookings.name')}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={t('bookings.namePlaceholder')}
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                label={t('bookings.notes')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('bookings.notesPlaceholder')}
              />

              {!isAuthed && (
                <Alert severity="info">
                  {t('bookings.loginHint')}
                </Alert>
              )}

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleBooking}
                disabled={createState.isLoading || !selectedDate || selectedHour === null || !clientPhone}
                startIcon={<CalendarTodayIcon />}
              >
                {createState.isLoading ? t('common.loading') : t('bookings.createBooking')}
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
      </Container>
    </Fade>
  );
}
