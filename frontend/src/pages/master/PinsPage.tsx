import { useState } from 'react';
import { MapPin, FolderOpen, Trash2, Plus, Pin, BarChart3, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  useGetMyPinsQuery,
  useGetPinStatsQuery,
  useDeletePinMutation,
  useCreatePinCheckoutMutation,
} from '@/features/masters/pinsApi';
import {
  usePaymentsSimulateMiaSandboxMutation,
} from '@/features/payments/paymentsApi';
import { useMastersFiltersQuery } from '@/features/masters/mastersApi';
import { unwrapList } from '@/utils/data';
import { getTranslatedCityName, getTranslatedCategoryName } from '@/utils/translateCityCategory';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoadingState, ErrorState } from '@/components/common/States';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface PinItem {
  id: string;
  category?: { name: string };
  city?: { name: string };
  expiresAt?: string;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function pickNumber(obj: unknown, key: string): number {
  if (!isRecord(obj)) return 0;
  const v = obj[key];
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

export default function PinsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const locale = getLocaleFromLanguage(i18n.language);
  const [openDialog, setOpenDialog] = useState(false);
  const [pinType, setPinType] = useState<'category' | 'city'>('category');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('');
  const [days, setDays] = useState(30);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [miaState, setMiaState] = useState<{ qrUrl: string; paymentId: string } | null>(null);

  const { data: pinsData, isLoading: pinsLoading, error: pinsError } = useGetMyPinsQuery();
  const { data: stats } = useGetPinStatsQuery();
  const { data: filters, isLoading: filtersLoading } = useMastersFiltersQuery();
  const [deletePin] = useDeletePinMutation();
  const [createCheckout, { isLoading: checkoutLoading }] = useCreatePinCheckoutMutation();
  const [simulateMia, { isLoading: simulateLoading }] = usePaymentsSimulateMiaSandboxMutation();

  const handleCreatePin = async () => {
    try {
      const result = await createCheckout({
        categoryId: pinType === 'category' ? selectedCategoryId : undefined,
        cityId: pinType === 'city' ? selectedCityId : undefined,
        days,
      }).unwrap();

      // MIA returns qrUrl + paymentId
      const qrUrl =
        isRecord(result) && typeof result.qrUrl === 'string'
          ? result.qrUrl
          : isRecord(result) && isRecord(result.data) && typeof result.data.qrUrl === 'string'
            ? result.data.qrUrl
            : undefined;

      const paymentId =
        isRecord(result) && typeof result.paymentId === 'string'
          ? result.paymentId
          : isRecord(result) && isRecord(result.data) && typeof result.data.paymentId === 'string'
            ? result.data.paymentId
            : '';

      if (qrUrl) {
        setOpenDialog(false);
        setMiaState({ qrUrl, paymentId });
      } else {
        // Fallback: old-style redirect URL
        const url =
          isRecord(result) && typeof result.url === 'string'
            ? result.url
            : isRecord(result) && isRecord(result.data) && typeof result.data.url === 'string'
              ? result.data.url
              : undefined;
        if (url) {
          window.location.href = url;
        } else {
          toast.error(t('pins.checkoutFailed', 'Failed to create checkout session'));
        }
      }
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'data' in err && (err as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || t('pins.checkoutFailed', 'Failed to create pin'));
    }
  };

  const handleSandboxSimulate = async () => {
    if (!miaState?.paymentId) return;
    try {
      await simulateMia({ paymentId: miaState.paymentId }).unwrap();
      toast.success(t('paymentOptions.sandboxSimulateSuccess', 'Payment simulated successfully'));
      setMiaState(null);
      navigate('/plans/checkout/success', { replace: true });
    } catch (e: unknown) {
      const err = e as { data?: { message?: string }; message?: string } | undefined;
      toast.error(err?.data?.message || err?.message || t('paymentOptions.sandboxSimulateFailed', 'Simulation failed'));
    }
  };

  const handleDelete = async (pinId: string) => {
    try {
      await deletePin({ id: pinId }).unwrap();
      toast.success('Pin deleted successfully');
      setDeleteConfirm(null);
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'data' in err && (err as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || 'Failed to delete pin');
    }
  };

  if (pinsLoading) return <LoadingState label="Loading pins..." />;
  if (pinsError) return <ErrorState error={pinsError as Error} onRetry={() => { }} />;

  const activePins: PinItem[] = Array.isArray(pinsData) ? pinsData : [];
  const statsRaw = stats as unknown;
  const statsPayload = isRecord(statsRaw) && isRecord(statsRaw.data) ? statsRaw.data : statsRaw;
  const activeCount = pickNumber(statsPayload, 'active');
  const expiredCount = pickNumber(statsPayload, 'expired');
  const totalCount = pickNumber(statsPayload, 'total');
  const fRoot = filters as { data?: { categories?: unknown; cities?: unknown }; categories?: unknown; cities?: unknown } | undefined;
  const f = fRoot?.data ?? fRoot;
  const categories = unwrapList(f?.categories) as { id: string; name: string }[];
  const cities = unwrapList(f?.cities) as { id: string; name: string }[];
  const price = pinType === 'category' ? 149 : 199;
  const totalPrice = Math.ceil((price * days) / 30);

  const sectionHeader = (icon: React.ReactNode, title: string, subtitle: string) => (
    <div className="border-b border-slate-100 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.04] px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-500">{icon}</div>
        <div>
          <h2 className="text-lg font-semibold text-foreground tracking-tight">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-8 lg:px-8">
      <div className="mb-8">
        <PageHeader
          title={t('pins.title', 'Закрепление в топ-3')}
          subtitle={t('pins.subtitle', 'Закрепите свой профиль в топ-3 результатов поиска')}
          actions={
            <Button onClick={() => setOpenDialog(true)} className="gap-2 border-0 font-semibold bg-amber-600 text-white shadow-md transition-all hover:bg-amber-700 hover:shadow-lg dark:bg-amber-600 dark:hover:bg-amber-500">
              <Plus className="size-4" />
              {t('pins.create', 'Создать закрепление')}
            </Button>
          }
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="overflow-hidden border-transparent dark:border-white/[0.08] bg-white dark:bg-black/40 dark:backdrop-blur-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none transition-all duration-300">
          {sectionHeader(
            <BarChart3 className="size-5" />,
            t('pins.stats', 'Статистика'),
            t('pins.statsSubtitle', 'Общая информация')
          )}
          <CardContent className="space-y-4 p-6">
            <StatCard
              title={t('pins.active', 'Активные')}
              value={activeCount}
              icon={<Pin className="size-5 text-emerald-600 opacity-70 dark:text-emerald-400" />}
            />
            <Separator className="bg-slate-100 dark:bg-white/[0.08]" />
            <StatCard
              title={t('pins.expired', 'Истекшие')}
              value={expiredCount}
              icon={<Pin className="size-5 text-muted-foreground opacity-70" />}
            />
            <Separator className="bg-slate-100 dark:bg-white/[0.08]" />
            <StatCard
              title={t('pins.total', 'Всего')}
              value={totalCount}
              icon={<BarChart3 className="size-5 text-amber-600 dark:text-amber-500 opacity-70" />}
            />
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-transparent dark:border-white/[0.08] bg-white dark:bg-black/40 dark:backdrop-blur-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none transition-all duration-300 md:col-span-2">
          {sectionHeader(
            <Pin className="size-5" />,
            t('pins.activePins', 'Активные закрепления'),
            t('pins.activePinsSubtitle', 'Ваши текущие закрепления')
          )}
          <CardContent className="p-6">
            {activePins.length === 0 ? (
              <Alert className="rounded-lg border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.04]">
                <AlertDescription>{t('pins.noPins', 'У вас пока нет активных закреплений')}</AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-4">
                {activePins.map((pin) => (
                  <Card key={pin.id} className="overflow-hidden border-transparent dark:border-white/[0.08] bg-white dark:bg-black/30 dark:backdrop-blur-sm shadow-[0_2px_10px_-3px_rgba(6,81,237,0.06)] hover:shadow-[0_6px_24px_rgb(0,0,0,0.06)] dark:shadow-none dark:hover:bg-white/[0.03] transition-all duration-300">
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {pin.category ? (
                            <>
                              <FolderOpen className="size-5 text-amber-600 dark:text-amber-500 opacity-70" />
                              <span className="text-base font-bold">{getTranslatedCategoryName(t, pin.category)}</span>
                              <Badge variant="secondary" className="font-semibold">
                                {t('pins.category', 'Категория')}
                              </Badge>
                            </>
                          ) : (
                            <>
                              <MapPin className="size-5 text-amber-600 dark:text-amber-500 opacity-70" />
                              <span className="text-base font-bold">{getTranslatedCityName(t, pin.city)}</span>
                              <Badge variant="secondary" className="font-semibold">
                                {t('pins.city', 'Город')}
                              </Badge>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          <strong>{t('pins.expiresAt', 'Истекает')}:</strong>{' '}
                          {formatDateShort(pin.expiresAt ?? '', locale)}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="default"
                        className="gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => setDeleteConfirm(pin.id)}
                      >
                        <Trash2 className="size-4" />
                        {t('common.delete', 'Удалить')}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Pin Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('pins.create', 'Создать закрепление')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('pins.type', 'Тип закрепления')}</Label>
              <Select
                value={pinType}
                onValueChange={(v) => {
                  setPinType(v as 'category' | 'city');
                  setSelectedCategoryId('');
                  setSelectedCityId('');
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="category">{t('pins.category', 'Категория')} - 149 MDL/мес</SelectItem>
                  <SelectItem value="city">{t('pins.city', 'Город')} - 199 MDL/мес</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {pinType === 'category' ? (
              <div className="space-y-2">
                <Label>{t('pins.selectCategory', 'Выберите категорию')}</Label>
                <Select
                  value={selectedCategoryId}
                  onValueChange={setSelectedCategoryId}
                  disabled={filtersLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={filtersLoading ? t('common.loading', 'Загрузка...') : t('pins.selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length === 0 ? null : (
                      categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {getTranslatedCategoryName(t, cat) || cat.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>{t('pins.selectCity', 'Выберите город')}</Label>
                <Select
                  value={selectedCityId}
                  onValueChange={setSelectedCityId}
                  disabled={filtersLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={filtersLoading ? t('common.loading', 'Загрузка...') : t('pins.selectCity')} />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.length === 0 ? null : (
                      cities.map((city) => (
                        <SelectItem key={city.id} value={city.id}>
                          {getTranslatedCityName(t, city) || city.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="pins-days">{t('pins.duration', 'Длительность (дней)')}</Label>
              <Input
                id="pins-days"
                type="number"
                min={30}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">{t('pins.minDuration', 'Минимум 30 дней')}</p>
            </div>

            <Alert className="rounded-lg border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.04]">
              <AlertDescription>
                {t('pins.priceInfo', 'Стоимость')}: {totalPrice} MDL за {days} {t('pins.days', 'дней')}
                <br />
                ({price} MDL/мес)
              </AlertDescription>
            </Alert>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="size-4" />
              <span>{t('pins.paymentMethod', 'Оплата через MIA')}</span>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOpenDialog(false)} className="border-0 bg-amber-50 text-amber-700 shadow-sm transition-all hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-800/40">
              {t('common.cancel', 'Отмена')}
            </Button>
            <Button
              onClick={handleCreatePin}
              disabled={
                checkoutLoading ||
                (pinType === 'category' ? !selectedCategoryId : !selectedCityId) ||
                days < 30
              }
            >
              {checkoutLoading ? t('common.loading', 'Загрузка...') : t('pins.pay', 'Оплатить')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MIA QR Payment Dialog */}
      <Dialog open={Boolean(miaState)} onOpenChange={(open) => !open && setMiaState(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('paymentOptions.mia.title', 'MIA')}</DialogTitle>
          </DialogHeader>
          {miaState && (
            <div className="flex flex-col items-center gap-6">
              <p className="text-sm text-muted-foreground text-center">
                {t('paymentOptions.mia.scanWithMia', 'Отсканируйте QR-код в приложении MIA для оплаты.')}
              </p>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(miaState.qrUrl)}`}
                alt="QR code for MIA payment"
                className="rounded-lg border border-border"
                width={200}
                height={200}
              />
              <Button asChild variant="outline" size="sm" className="w-full">
                <a href={miaState.qrUrl} target="_blank" rel="noopener noreferrer">
                  {t('paymentOptions.mia.openLink', 'Открыть страницу оплаты')}
                </a>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                disabled={simulateLoading}
                onClick={handleSandboxSimulate}
              >
                {simulateLoading ? t('paymentOptions.loading', 'Загрузка...') : t('paymentOptions.sandboxSimulate', 'Протестировать (Sandbox)')}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {deleteConfirm && (
        <ConfirmDialog
          open={true}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={async () => handleDelete(deleteConfirm)}
          title={t('pins.deleteConfirm', 'Удалить закрепление?')}
          description={t('pins.deleteMessage', 'Вы уверены, что хотите удалить это закрепление?')}
        />
      )}
    </div>
  );
}
