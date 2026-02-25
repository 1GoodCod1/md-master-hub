import { useEffect, useMemo, useState, useCallback } from 'react';
import { ExternalLink, User, Phone, Clock, Filter, Download, AlertCircle, MessageSquare } from 'lucide-react';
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
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8 lg:px-8">
      <div className="mb-8">
        <PageHeader title={t('leads.title')} subtitle={t('leads.subtitle')} />
      </div>

      <Card className="overflow-hidden border-transparent dark:border-white/[0.08] bg-white dark:bg-black/40 dark:backdrop-blur-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none transition-all duration-300">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.04] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-500">
              <Filter className="size-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground tracking-tight">{t('leads.myLeads')}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Label className="sr-only">{t('leads.status')}</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as LeadFilterStatus)}>
                <SelectTrigger className="min-w-[180px] rounded-lg border-slate-200 dark:border-white/[0.1] bg-white dark:bg-black/40 dark:backdrop-blur-xl">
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

        <CardContent className="px-6 py-6 sm:px-8">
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
                  <div className={index === 0 ? 'pb-2' : 'py-2'}>
                    <Card
                      key={lead.id}
                      className={cn(
                        'group relative overflow-hidden transition-all duration-500',
                        'border border-slate-200/60 dark:border-white/[0.06] bg-white dark:bg-[#0c0c0e]',
                        'hover:border-amber-500/40 hover:shadow-[0_8px_30px_-4px_rgba(245,158,11,0.15)] dark:hover:border-amber-500/30 dark:hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.5)]',
                        isRecent(String(lead.id)) && 'bg-amber-50/30 dark:bg-amber-500/[0.02]',
                        isClosed && 'opacity-75 grayscale-[0.3]'
                      )}
                      onMouseEnter={() => {
                        if (lead?.id) {
                          dispatch(leadsApi.util.prefetch('leadsById', { id: String(lead.id) }, { force: false }));
                        }
                      }}
                    >
                      {/* Accent top border on hover */}
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:from-amber-600 dark:to-orange-700" />

                      <CardContent className="flex flex-col gap-6 p-6 sm:p-7">
                        {/* Header Row: Info + Status Actions */}
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

                          {/* Left: Avatar & Main Info */}
                          <div className="flex gap-4 sm:gap-5 flex-1 min-w-0">
                            {/* Avatar */}
                            <div className="flex shrink-0 items-center justify-center p-3 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/[0.05] transition-colors group-hover:bg-amber-100 group-hover:dark:bg-amber-500/10 h-14 w-14 sm:h-16 sm:w-16">
                              <User className="size-6 text-slate-500 transition-colors group-hover:text-amber-600 dark:text-slate-400 dark:group-hover:text-amber-500" />
                            </div>

                            {/* Details */}
                            <div className="flex flex-col justify-center space-y-1.5 min-w-0">
                              <div className="flex items-center gap-3">
                                <h3 className="truncate text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-amber-700 dark:text-slate-100 dark:group-hover:text-amber-400">
                                  {lead?.clientName || t('leads.client')}
                                </h3>
                                {/* Mobile Status */}
                                <div className="sm:hidden shrink-0 mt-0.5">
                                  <StatusChip kind="lead" value={lead?.status} />
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                                {lead?.clientPhone && (
                                  <div className="flex items-center gap-1.5 transition-colors hover:text-slate-800 dark:hover:text-slate-200">
                                    <Phone className="size-4 opacity-70" />
                                    <span>{lead.clientPhone}</span>
                                  </div>
                                )}
                                {lead?.createdAt && (
                                  <div className="flex items-center gap-1.5 transition-colors hover:text-slate-800 dark:hover:text-slate-200">
                                    <Clock className="size-4 opacity-70" />
                                    <span>{formatDateTimeString(lead.createdAt, locale)}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Status Dropdown */}
                          <div className="flex flex-row items-center justify-end gap-3 sm:flex-col sm:items-end w-full sm:w-auto mt-2 sm:mt-0 pt-4 sm:pt-0 border-t border-slate-100 dark:border-white/[0.05] sm:border-0 pl-1 sm:pl-0">
                            <div className="hidden sm:block">
                              <StatusChip kind="lead" value={lead?.status} />
                            </div>
                            <Select
                              value={(lead?.status as LeadStatus) ?? 'NEW'}
                              onValueChange={(v) => onChangeStatus(String(lead.id), v as LeadStatus)}
                              disabled={isUpdating || isClosed}
                            >
                              <SelectTrigger className="h-10 w-[140px] rounded-xl border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-black/40 shadow-sm transition-all hover:bg-white focus:ring-amber-500/20 dark:hover:bg-white/[0.02] dark:focus:ring-amber-500/30">
                                <SelectValue placeholder={t('leads.setStatus')} />
                              </SelectTrigger>
                              <SelectContent>
                                {LEAD_STATUS_OPTIONS.filter((s) => s !== 'SPAM').map((s) => (
                                  <SelectItem key={s} value={s} className="cursor-pointer">
                                    {t(`leads.${s.toLowerCase()}` as 'leads.new' | 'leads.in_progress' | 'leads.closed' | 'leads.spam')}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Progress Bar Container */}
                        <div className="ml-0 sm:ml-20 -mt-2">
                          {/* sm:ml-20 simulates the avatar width offset (w-16 + gap-5 ≈ 5rem/20) so the bar starts aligned with text on desktop */}
                          <div className="max-w-md pt-1 pb-1">
                            <LeadStatusProgress status={lead?.status} compact />
                          </div>
                        </div>

                        {/* Message Box */}
                        {lead?.message && (
                          <div className="relative rounded-2xl border border-slate-100 dark:border-white/[0.04] bg-slate-50/50 dark:bg-white/[0.02] p-5 shadow-inner transition-colors group-hover:bg-slate-50 dark:group-hover:bg-white/[0.03]">
                            <MessageSquare className="absolute right-4 top-4 size-10 text-slate-200/50 opacity-50 dark:text-white/[0.02] dark:opacity-100 pointer-events-none" />
                            <p className="relative z-10 text-[15px] font-medium leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-3 hover:line-clamp-none transition-all">
                              {lead.message}
                            </p>
                          </div>
                        )}

                        {/* Footer / Actions */}
                        {lead?.id && (
                          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <div className="flex gap-3">

                              <Button
                                size="sm"
                                onClick={() => nav(`/dashboard/leads/${encodeId(String(lead.id))}`)}
                                className="h-9 gap-2 rounded-lg border-0 bg-amber-600 px-5 font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-lg dark:bg-amber-500 dark:text-amber-950 dark:hover:bg-amber-400"
                              >
                                {t('leads.open')}
                                <ExternalLink className="size-4 opacity-80" />
                              </Button>
                            </div>

                            {!isClosed && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  if (window.confirm(t('leads.confirmSpam'))) {
                                    onChangeStatus(String(lead.id), 'SPAM');
                                  }
                                }}
                                className="h-9 gap-2 rounded-lg px-3 font-semibold text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                              >
                                <AlertCircle className="size-4 opacity-80" />
                                <span className="hidden sm:inline">{t('leads.markAsSpam')}</span>
                                <span className="sm:hidden">{t('leads.spamLabel')}</span>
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
