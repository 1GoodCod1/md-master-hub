import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Alert,
  Paper,
  Container,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import {
  useGetMyPinsQuery,
  useGetPinStatsQuery,
  useDeletePinMutation,
  useCreatePinCheckoutMutation,
} from '@/features/masters/pinsApi';
import { useMastersFiltersQuery } from '@/features/masters/mastersApi';
import { unwrapList } from '@/utils/unwrapList';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoadingState, ErrorState } from '@/components/common/States';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StatCard } from '@/components/ui/StatCard';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PushPinIcon from '@mui/icons-material/PushPin';
import BarChartIcon from '@mui/icons-material/BarChart';

export default function PinsPage() {
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const [pinType, setPinType] = useState<'category' | 'city'>('category');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('');
  const [days, setDays] = useState(30);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: pinsData, isLoading: pinsLoading, error: pinsError } = useGetMyPinsQuery();
  const { data: stats } = useGetPinStatsQuery();
  const { data: filters, isLoading: filtersLoading } = useMastersFiltersQuery();
  const [deletePin] = useDeletePinMutation();
  const [createCheckout, { isLoading: checkoutLoading }] = useCreatePinCheckoutMutation();

  const handleCreatePin = async () => {
    try {
      const result = await createCheckout({
        categoryId: pinType === 'category' ? selectedCategoryId : undefined,
        cityId: pinType === 'city' ? selectedCityId : undefined,
        days,
      }).unwrap();

      if (result.url) {
        window.location.href = result.url;
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to create pin');
    }
  };

  const handleDelete = async (pinId: string) => {
    try {
      await deletePin({ id: pinId }).unwrap();
      toast.success('Pin deleted successfully');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete pin');
    }
  };

  if (pinsLoading) return <LoadingState label="Loading pins..." />;
  if (pinsError) return <ErrorState error={pinsError as any} onRetry={() => {}} />;

  // Убеждаемся, что pins - это массив
  const activePins = Array.isArray(pinsData) ? pinsData : [];
  
  // Извлекаем категории и города из ответа API
  // API может возвращать данные в обертке { data: { categories, cities } } или напрямую
  const fRoot: any = filters;
  const f: any = fRoot?.data ?? fRoot;
  
  const categories = unwrapList(f?.categories);
  const cities = unwrapList(f?.cities);
  
  // Отладочная информация (временно, для диагностики)
  if (import.meta.env.DEV) {
    console.log('[PinsPage] Filters data:', filters);
    console.log('[PinsPage] Unwrapped filters (f):', f);
    console.log('[PinsPage] Categories:', categories);
    console.log('[PinsPage] Cities:', cities);
    console.log('[PinsPage] Filters loading:', filtersLoading);
  }

  const price = pinType === 'category' ? 149 : 199;
  const totalPrice = Math.ceil((price * days) / 30);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('pins.title', 'Закрепление в топ-3')}
        subtitle={t('pins.subtitle', 'Закрепите свой профиль в топ-3 результатов поиска')}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            {t('pins.create', 'Создать закрепление')}
          </Button>
        }
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.palette.mode === 'dark' 
                ? '0 4px 20px rgba(0,0,0,0.3)' 
                : '0 4px 20px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <BarChartIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t('pins.stats', 'Статистика')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  {t('pins.statsSubtitle', 'Общая информация')}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
              <Stack spacing={3}>
                <StatCard
                  title={t('pins.active', 'Активные')}
                  value={stats?.active || 0}
                  icon={<PushPinIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
                />
                <Divider />
                <StatCard
                  title={t('pins.expired', 'Истекшие')}
                  value={stats?.expired || 0}
                  icon={<PushPinIcon sx={{ color: 'text.secondary', opacity: 0.7 }} />}
                />
                <Divider />
                <StatCard
                  title={t('pins.total', 'Всего')}
                  value={stats?.total || 0}
                  icon={<BarChartIcon sx={{ color: 'primary.main', opacity: 0.7 }} />}
                />
              </Stack>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.palette.mode === 'dark' 
                ? '0 4px 20px rgba(0,0,0,0.3)' 
                : '0 4px 20px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <PushPinIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t('pins.activePins', 'Активные закрепления')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  {t('pins.activePinsSubtitle', 'Ваши текущие закрепления')}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
              {activePins.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  {t('pins.noPins', 'У вас пока нет активных закреплений')}
                </Alert>
              ) : (
                <Stack spacing={2.5}>
                  {activePins.map((pin: any) => (
                    <Card 
                      key={pin.id} 
                      elevation={0}
                      sx={{
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          borderColor: 'primary.main',
                        },
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                          <Stack spacing={1.5} sx={{ flex: 1 }}>
                            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                              {pin.category ? (
                                <>
                                  <CategoryIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.7 }} />
                                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                    {pin.category.name}
                                  </Typography>
                                  <Chip 
                                    size="small" 
                                    label={t('pins.category', 'Категория')}
                                    sx={{ fontWeight: 600 }}
                                  />
                                </>
                              ) : (
                                <>
                                  <LocationOnIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.7 }} />
                                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                    {pin.city.name}
                                  </Typography>
                                  <Chip 
                                    size="small" 
                                    label={t('pins.city', 'Город')}
                                    sx={{ fontWeight: 600 }}
                                  />
                                </>
                              )}
                            </Stack>
                            <Typography variant="body2" color="text.secondary">
                              <strong>{t('pins.expiresAt', 'Истекает')}:</strong>{' '}
                              {new Date(pin.expiresAt).toLocaleDateString()}
                            </Typography>
                          </Stack>
                          <Button
                            variant="outlined"
                            color="error"
                            size="medium"
                            startIcon={<DeleteIcon />}
                            onClick={() => setDeleteConfirm(pin.id)}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
                            }}
                          >
                            {t('common.delete', 'Удалить')}
                          </Button>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Dialog для создания закрепления */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('pins.create', 'Создать закрепление')}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>{t('pins.type', 'Тип закрепления')}</InputLabel>
              <Select
                value={pinType}
                onChange={(e) => {
                  setPinType(e.target.value as 'category' | 'city');
                  setSelectedCategoryId('');
                  setSelectedCityId('');
                }}
              >
                <MenuItem value="category">
                  {t('pins.category', 'Категория')} - 149 MDL/мес
                </MenuItem>
                <MenuItem value="city">
                  {t('pins.city', 'Город')} - 199 MDL/мес
                </MenuItem>
              </Select>
            </FormControl>

            {pinType === 'category' ? (
              <FormControl fullWidth>
                <InputLabel>{t('pins.selectCategory', 'Выберите категорию')}</InputLabel>
                <Select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  disabled={filtersLoading}
                >
                  {filtersLoading ? (
                    <MenuItem disabled>{t('common.loading', 'Загрузка...')}</MenuItem>
                  ) : categories.length === 0 ? (
                    <MenuItem disabled>{t('pins.noCategories', 'Нет доступных категорий')}</MenuItem>
                  ) : (
                    categories.map((cat: any) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            ) : (
              <FormControl fullWidth>
                <InputLabel>{t('pins.selectCity', 'Выберите город')}</InputLabel>
                <Select
                  value={selectedCityId}
                  onChange={(e) => setSelectedCityId(e.target.value)}
                  disabled={filtersLoading}
                >
                  {filtersLoading ? (
                    <MenuItem disabled>{t('common.loading', 'Загрузка...')}</MenuItem>
                  ) : cities.length === 0 ? (
                    <MenuItem disabled>{t('pins.noCities', 'Нет доступных городов')}</MenuItem>
                  ) : (
                    cities.map((city: any) => (
                      <MenuItem key={city.id} value={city.id}>
                        {city.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            )}

            <TextField
              label={t('pins.duration', 'Длительность (дней)')}
              type="number"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              inputProps={{ min: 30 }}
              helperText={t('pins.minDuration', 'Минимум 30 дней')}
              fullWidth
            />

            <Alert severity="info">
              <Typography variant="body2">
                {t('pins.priceInfo', 'Стоимость')}: {totalPrice} MDL за {days} {t('pins.days', 'дней')}
                <br />
                ({price} MDL/мес)
              </Typography>
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>{t('common.cancel', 'Отмена')}</Button>
          <Button
            variant="contained"
            onClick={handleCreatePin}
            disabled={checkoutLoading || (pinType === 'category' ? !selectedCategoryId : !selectedCityId) || days < 30}
          >
            {checkoutLoading ? t('common.loading', 'Загрузка...') : t('pins.pay', 'Оплатить')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog для удаления */}
      {deleteConfirm && (
        <ConfirmDialog
          open={true}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={async () => {
            await handleDelete(deleteConfirm);
          }}
          title={t('pins.deleteConfirm', 'Удалить закрепление?')}
          description={t('pins.deleteMessage', 'Вы уверены, что хотите удалить это закрепление?')}
        />
      )}
    </Container>
  );
}
