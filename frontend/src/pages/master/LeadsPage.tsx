import { useEffect, useMemo, useState, useCallback } from 'react';
import { Copy, ExternalLink, User, Phone, Clock, Filter, Download, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Virtuoso } from 'react-virtuoso';
import { encodeId } from '@/utils/id-encoder';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadLeads, RECENT_TTL } from '@/features/socket/socketSlice';
import { leadsApi, useLeadsMyListQuery, useLeadsUpdateStatusMutation } from '@/features/leads/leadsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { selectPlan } from '@/features/auth/selectors';
import { exportService } from '@/features/export/exportApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { LEAD_STATUS_OPTIONS, type LeadStatus, type LeadFilterStatus } from '@/types/leads';
import { LeadStatusProgress } from '@/components/leads/LeadStatusProgress';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

function extractItems(resp: unknown): unknown[] {
  const root = (resp as { data?: unknown })?.data ?? resp;
  if (!root || typeof root !== 'object') return [];

  if (Array.isArray(root)) return root;
  const r = root as { items?: unknown[]; rows?: unknown[] };
  if (Array.isArray(r.items)) return r.items;
  if (Array.isArray(r.rows)) return r.rows;

  const nested = (root as { data?: unknown; result?: unknown }).data ?? (root as { result?: unknown }).result ?? null;
  if (Array.isArray(nested)) return nested;
  if (nested && typeof nested === 'object' && Array.isArray((nested as { items?: unknown[] }).items)) {
    return (nested as { items: unknown[] }).items;
  }
  return [];
}

export default function LeadsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<LeadFilterStatus>('ALL');

  useEffect(() => {
    dispatch(clearUnreadLeads());
  }, [dispatch]);

  const recentMap = useAppSelector((s) => s.socket.recent.leads);
  const plan = useAppSelector(selectPlan) ?? 'BASIC';
  const isPremium = plan === 'PREMIUM';

  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as { data?: { id?: string }; id?: string })?.data?.id ?? (myProfile.data as { id?: string })?.id ?? null;
  const accessToken = useAppSelector((state) => state.auth.tokens?.accessToken);

  const params = useMemo(() => (status === 'ALL' ? undefined : { status }), [status]);

  const { data, isLoading, isError, error, refetch } = useLeadsMyListQuery(params);
  const items = extractItems(data) as { id?: string; clientName?: string; clientPhone?: string; createdAt?: string; message?: string; status?: string }[];

  const [updateStatus, { isLoading: isUpdating }] = useLeadsUpdateStatusMutation();

  const isRecent = useCallback(
    (id: string) => {
      const ts = recentMap?.[id];
      if (!ts) return false;
      return Date.now() - ts < RECENT_TTL;
    },
    [recentMap],
  );

  const onChangeStatus = async (id: string, next: LeadStatus) => {
    try {
      await updateStatus({ id, body: { status: next } }).unwrap();
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'data' in e && (e as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || (e instanceof Error ? e.message : t('leads.updateStatusFailed')));
    }
  };

  if (isLoading) return <LoadingState label={t('leads.loadingLeads')} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      <PageHeader title={t('leads.title')} subtitle={t('leads.subtitle')} />

      <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border dark:border-white/[0.08] bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Filter className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
            <h2 className="text-lg font-bold text-foreground">{t('leads.myLeads')}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Label className="sr-only">{t('leads.status')}</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as LeadFilterStatus)}>
                <SelectTrigger className="min-w-[180px] rounded-lg">
                  <SelectValue placeholder={t('leads.status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">{t('common.all')}</SelectItem>
                  {LEAD_STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {t(`leads.${s.toLowerCase()}` as 'leads.new' | 'leads.in_progress' | 'leads.closed' | 'leads.spam')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isPremium && masterId && (
              <>
                <Button
                  size="sm"
                  onClick={async () => {
                    try {
                      await exportService.exportLeadsCSV(masterId, accessToken ?? undefined);
                      toast.success(t('export.leadsCSVSuccess'));
                    } catch (err: unknown) {
                      toast.error(err instanceof Error ? err.message : t('export.exportFailed'));
                    }
                  }}
                  className="border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600"
                >
                  <Download className="mr-2 size-4" />
                  {t('export.exportCSV')}
                </Button>
                <Button
                  size="sm"
                  onClick={async () => {
                    try {
                      await exportService.exportLeadsExcel(masterId, accessToken ?? undefined);
                      toast.success(t('export.leadsExcelSuccess'));
                    } catch (err: unknown) {
                      toast.error(err instanceof Error ? err.message : t('export.exportFailed'));
                    }
                  }}
                  className="border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600"
                >
                  <Download className="mr-2 size-4" />
                  {t('export.exportExcel')}
                </Button>
              </>
            )}
          </div>
        </div>

        <CardContent className="px-4 py-6 sm:px-6">
          {items.length === 0 ? (
            <EmptyState title={t('leads.noLeadsYet')} description={t('leads.noLeadsDescription')} />
          ) : (
            <Virtuoso
              useWindowScroll
              totalCount={items.length}
              itemContent={(index) => {
                const lead = items[index];
                const isClosed = lead?.status === 'CLOSED' || lead?.status === 'SPAM';

                return (
                  <div className={index === 0 ? '' : 'mt-4'}>
                    <Card
                      key={lead.id}
                      className={cn(
                        'cursor-default border-border dark:border-white/[0.08] transition-all duration-200 hover:border-amber-500/50 hover:shadow-md',
                        isRecent(String(lead.id)) && 'bg-amber-500/5',
                        isClosed && 'opacity-80 grayscale-[0.2]'
                      )}
                      onMouseEnter={() => {
                        if (lead?.id) {
                          dispatch(leadsApi.util.prefetch('leadsById', { id: String(lead.id) }, { force: false }));
                        }
                      }}
                    >
                      <CardContent className="space-y-4 p-4 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center justify-between sm:justify-start gap-2">
                              <div className="flex items-center gap-2">
                                <User className="size-5 text-primary opacity-70" />
                                <span className="text-lg font-bold">{lead?.clientName ?? 'Lead'}</span>
                              </div>
                              <div className="sm:hidden">
                                <StatusChip kind="lead" value={lead?.status} />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                              {lead?.clientPhone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="size-4 opacity-70" />
                                  {lead.clientPhone}
                                </span>
                              )}
                              {lead?.createdAt && (
                                <span className="flex items-center gap-1">
                                  <Clock className="size-4 opacity-70" />
                                  {formatDateTimeString(lead.createdAt, locale)}
                                </span>
                              )}
                            </div>

                            {/* Progress bar */}
                            <div className="pt-2 max-w-xs">
                              <LeadStatusProgress status={lead?.status} compact />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <div className="hidden sm:block">
                              <StatusChip kind="lead" value={lead?.status} />
                            </div>
                            <Select
                              value={(lead?.status as LeadStatus) ?? 'NEW'}
                              onValueChange={(v) => onChangeStatus(String(lead.id), v as LeadStatus)}
                              disabled={isUpdating || isClosed}
                            >
                              <SelectTrigger className="min-w-[160px] rounded-lg">
                                <SelectValue placeholder={t('leads.setStatus')} />
                              </SelectTrigger>
                              <SelectContent>
                                {LEAD_STATUS_OPTIONS.filter(s => s !== 'SPAM').map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {t(`leads.${s.toLowerCase()}` as 'leads.new' | 'leads.in_progress' | 'leads.closed' | 'leads.spam')}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {lead?.message && (
                          <>
                            <Separator />
                            <div className="rounded-lg border border-border bg-muted/50 p-4">
                              <p className="font-medium leading-relaxed">{lead.message}</p>
                            </div>
                          </>
                        )}

                        {lead?.id && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  navigator.clipboard.writeText(String(lead.id));
                                  toast.success(t('common.copied'));
                                }}
                                className="border-0 font-semibold bg-amber-50 text-amber-700 shadow-sm transition-all hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-800/40"
                              >
                                <Copy className="mr-2 size-4" />
                                {t('leads.copyId')}
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => nav(`/dashboard/leads/${encodeId(String(lead.id))}`)}
                                className="border-0 font-semibold bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600"
                              >
                                {t('leads.open')}
                                <ExternalLink className="ml-2 size-4" />
                              </Button>
                            </div>

                            {!isClosed && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  if (window.confirm(t('leads.confirmSpam'))) {
                                    onChangeStatus(String(lead.id), 'SPAM');
                                  }
                                }}
                                className="gap-2 shadow-lg"
                              >
                                <AlertCircle className="size-4" />
                                {t('leads.spam')}
                              </Button>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                );
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
