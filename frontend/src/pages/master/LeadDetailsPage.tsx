import {
  ArrowLeft,
  User,
  Phone,
  MessageSquare,
  Paperclip,
  ExternalLink,
  Copy,
  MessageCircle,
  Loader2,
  AlertCircle,
  Filter,
} from 'lucide-react';
import { useEffect } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLeadsByIdQuery, useLeadsUpdateStatusMutation } from '@/features/leads/leadsApi';
import { useCreateConversationMutation, useGetConversationByLeadIdQuery } from '@/features/chat/chatApi';
import { LeadStatusProgress } from '@/components/leads/LeadStatusProgress';
import { LEAD_STATUS_OPTIONS, type LeadStatus } from '@/types/leads';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { mediaUrl } from '@/utils/media';
import { decodeId } from '@/utils/id-encoder';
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

function unwrapLead(data: unknown): Record<string, unknown> | undefined {
  const d = data as { data?: unknown } | undefined;
  return (d?.data ?? d) as Record<string, unknown> | undefined;
}

export default function LeadDetailsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const encodedId = id ?? '';
  const decodedId = decodeId(encodedId);
  const leadId = decodedId || encodedId;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(leadId);
  const isValidId = isUuid || decodedId !== null;

  const q = useLeadsByIdQuery({ id: leadId }, { skip: !isValidId });
  const { data: existingConversation } = useGetConversationByLeadIdQuery(leadId, { skip: !isValidId });
  const [createConversation, { isLoading: isCreatingChat }] = useCreateConversationMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useLeadsUpdateStatusMutation();

  const lead = unwrapLead(q.data);
  const status = lead?.status;

  const onChangeStatus = async (next: LeadStatus) => {
    if (!leadId) return;
    try {
      await updateStatus({ id: leadId, body: { status: next } }).unwrap();
      toast.success(t('leads.statusUpdated'));
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'data' in e && (e as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || (e instanceof Error ? e.message : t('leads.updateStatusFailed')));
    }
  };

  const handleOpenChat = async () => {
    try {
      if (existingConversation) {
        navigate(`/dashboard/chat/${(existingConversation as { id: string }).id}`);
        return;
      }
      const conversation = await createConversation({ leadId }).unwrap();
      navigate(`/dashboard/chat/${(conversation as { id: string }).id}`);
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'data' in err && (err as { data?: { message?: string } }).data?.message;
      toast.error((msg as string) || 'Failed to open chat');
    }
  };

  if (!leadId || !isValidId) {
    return <ErrorState error={{ message: t('leads.invalidLeadId') } as Error} onRetry={() => { }} />;
  }
  if (q.isLoading) return <LoadingState label={t('leads.loadingLead')} />;
  if (q.isError) return <ErrorState error={q.error as Error} onRetry={q.refetch} />;

  const files = Array.isArray(lead?.files) ? lead.files : [];
  const isClosed = status === 'CLOSED' || status === 'SPAM';

  const client = lead?.client as Record<string, string> | undefined;
  const fromClient = client
    ? [client.firstName, client.lastName].filter(Boolean).join(' ').trim()
    : '';
  const clientName: string =
    (typeof lead?.clientName === 'string' && lead.clientName.trim()) || fromClient || String(t('leads.client'));

  const sectionHeader = (icon: React.ReactNode, title: string, subtitle: string) => (
    <div className="flex items-center gap-2 border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
      {icon}
      <div>
        <h2 className="text-base font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
      <PageHeader
        title={t('leads.leadDetailsTitle', { id: String(lead?.id ?? '').slice(0, 8) })}
        subtitle={lead?.createdAt ? formatDateTimeString(lead.createdAt as string, getLocaleFromLanguage(i18n.language)) : ''}
        crumbs={[
          { label: t('dashboard.title'), to: '/dashboard' },
          { label: t('leads.title'), to: '/dashboard/leads' },
          { label: t('leads.details') },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={handleOpenChat} disabled={isCreatingChat} className="gap-2 border-0 font-semibold bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600">
              {isCreatingChat ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MessageCircle className="size-4" />
              )}
              {existingConversation ? t('leads.openChat') : t('leads.startChat')}
            </Button>
            <Button asChild className="gap-2 border-0 font-semibold bg-amber-50 text-amber-700 shadow-sm transition-all hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-800/40">
              <RouterLink to="/dashboard/leads">
                <ArrowLeft className="size-4" />
                {t('common.back')}
              </RouterLink>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-1">
        <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
          {sectionHeader(
            <User className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />,
            t('leads.client'),
            t('leads.contactDetails')
          )}
          <CardContent className="space-y-4 px-4 py-6 sm:px-6">
            <div>
              <h3 className="text-xl font-bold">{String(clientName)}</h3>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="size-4 opacity-70" />
                <span>{String(lead?.clientPhone ?? '—')}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip kind="lead" value={status as string} />
              {typeof lead?.spamScore === 'number' && (
                <Badge variant="secondary" className="font-semibold">
                  {String(t('leads.spamScore', { score: lead.spamScore }))}
                </Badge>
              )}
            </div>

            <div className="pt-2 max-w-sm">
              <LeadStatusProgress status={status as string} />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
          {sectionHeader(
            <Filter className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />,
            t('leads.management'),
            t('leads.manageStatusSubtitle', 'Управление статусом и действиями')
          )}
          <CardContent className="space-y-4 px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1 min-w-[200px]">
                <h4 className="text-sm font-bold">{t('leads.currentStatus')}</h4>
                <Select
                  value={(status as LeadStatus) ?? 'NEW'}
                  onValueChange={(v) => onChangeStatus(v as LeadStatus)}
                  disabled={isUpdatingStatus || isClosed}
                >
                  <SelectTrigger className="w-full sm:max-w-xs rounded-lg">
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
                {isClosed && (
                  <p className="text-xs text-muted-foreground italic pt-1">
                    {t('leads.statusLocked', 'Этот лид закрыт, изменение статуса невозможно')}
                  </p>
                )}
              </div>

              {!isClosed && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (window.confirm(t('leads.confirmSpam'))) {
                      onChangeStatus('SPAM');
                    }
                  }}
                  className="gap-2 shadow-lg"
                >
                  <AlertCircle className="size-4" />
                  {t('leads.markAsSpam', 'Пометить как спам')}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
          {sectionHeader(
            <MessageSquare className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />,
            t('leads.message'),
            t('leads.clientRequest')
          )}
          <CardContent className="px-4 py-6 sm:px-6">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="whitespace-pre-wrap font-medium leading-relaxed">
                {String(lead?.message ?? '—')}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
          {sectionHeader(
            <Paperclip className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />,
            t('leads.files'),
            t('leads.attachmentsCount', { current: files.length, limit: 10 })
          )}
          <CardContent className="px-4 py-6 sm:px-6">
            {files.length === 0 ? (
              <p className="italic text-muted-foreground">{t('leads.noFilesAttached')}</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {files.map((x: unknown) => {
                  const item = x as { file?: Record<string, unknown>; id?: string };
                  const f = item?.file ?? item;
                  const file = f as { path?: string; mimetype?: string; filename?: string; size?: number; id?: string };
                  const url = mediaUrl(file?.path);
                  const isImage =
                    typeof file?.mimetype === 'string'
                      ? file.mimetype.startsWith('image/')
                      : /\.(png|jpe?g|webp|gif)$/i.test(String(file?.path));

                  return (
                    <Card key={file?.id ?? item?.id} className="overflow-hidden border-border dark:border-white/[0.08] transition-all hover:border-amber-500/50 hover:shadow-md">
                      {isImage ? (
                        <button
                          type="button"
                          className="block w-full cursor-pointer border-0 bg-transparent p-0"
                          onClick={() => window.open(url, '_blank')}
                        >
                          <img
                            src={url}
                            alt={file?.filename ?? 'file'}
                            className="h-44 w-full object-cover transition-transform hover:scale-[1.02]"
                          />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="flex h-44 w-full items-center justify-center bg-muted/50 transition-colors hover:bg-muted"
                          onClick={() => window.open(url, '_blank')}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <Paperclip className="size-10 text-muted-foreground opacity-50" />
                            <span className="max-w-[220px] truncate text-xs text-muted-foreground" title={file?.filename}>
                              {file?.filename ?? 'Attachment'}
                            </span>
                          </div>
                        </button>
                      )}
                      <div className="space-y-2 p-3">
                        <p className="truncate text-sm font-bold" title={file?.filename}>
                          {file?.filename ?? 'Attachment'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {typeof file?.size === 'number' ? `${Math.round(file.size / 1024)} KB` : '—'}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="gap-1 border-0 font-semibold bg-amber-600 text-white shadow-sm transition-all hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600"
                            onClick={() => window.open(url, '_blank')}
                          >
                            <ExternalLink className="size-3.5" />
                            {t('common.open')}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1 font-semibold"
                            onClick={() => {
                              navigator.clipboard.writeText(url);
                              toast.success(t('common.copied'));
                            }}
                          >
                            <Copy className="size-3.5" />
                            {t('common.copyLink')}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
