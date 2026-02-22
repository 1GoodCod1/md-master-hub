import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Plus } from 'lucide-react';
import { useReportsMyQuery, useReportsCreateMutation } from '@/features/reports/reportsApi';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { getTranslatedCategoryName } from '@/utils/translateCityCategory';
import { getStatusColor } from '@/utils/reports';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

export default function ClientReportsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const [openDialog, setOpenDialog] = useState(false);
  const [openSelectMasterDialog, setOpenSelectMasterDialog] = useState(false);
  const [selectedMaster, setSelectedMaster] = useState<{
    id: string;
    user?: { firstName?: string; lastName?: string };
  } | null>(null);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');

  const reports = useReportsMyQuery();
  const leads = useLeadsMyListQuery();
  const [createReport, createState] = useReportsCreateMutation();

  const reportsList = (() => {
    const raw = reports.data as unknown;
    if (Array.isArray(raw)) return raw;
    if (isRecord(raw) && Array.isArray(raw.data)) return raw.data;
    return [];
  })();
  const leadsList = leads.data ?? [];

  const handleOpenSelectMasterDialog = () => {
    if (leadsList.length === 0) {
      toast.error(t('reports.noLeads'));
      return;
    }
    setOpenSelectMasterDialog(true);
  };

  const handleOpenDialog = (master: { id: string; user?: { firstName?: string; lastName?: string } }) => {
    const hasLead = leadsList.some((lead) => lead.masterId === master.id);
    if (!hasLead) {
      toast.error(t('reports.noLeadError'));
      return;
    }
    setSelectedMaster(master);
    setOpenSelectMasterDialog(false);
    setOpenDialog(true);
    setReason('');
    setDescription('');
  };

  const handleCreateReport = async () => {
    if (!selectedMaster || !reason || !description) {
      toast.error(t('reports.fillAllFields'));
      return;
    }
    try {
      const lead = leadsList.find((l) => l.masterId === selectedMaster.id);
      await createReport({
        masterId: selectedMaster.id,
        leadId: lead?.id,
        reason,
        description,
      }).unwrap();
      toast.success(t('reports.created'));
      setOpenDialog(false);
      setSelectedMaster(null);
    } catch (err: unknown) {
      const message = err && typeof err === 'object' && 'data' in err && err.data && typeof (err.data as { message?: string }).message === 'string'
        ? (err.data as { message: string }).message
        : err instanceof Error ? err.message : t('reports.createFailed');
      toast.error(message);
    }
  };

  const mastersFromLeads = leadsList
    .map((lead) => lead.master)
    .filter(
      (master: unknown, index: number, self: unknown[]) =>
        master && typeof master === 'object' && 'id' in master &&
        self.findIndex((m) => m && typeof m === 'object' && 'id' in m && (m as { id?: string }).id === (master as { id?: string }).id) === index
    );

  if (reports.isLoading || leads.isLoading) return <CardsSkeleton count={5} />;
  if (reports.isError) return <ErrorState error={reports.error as Error} onRetry={reports.refetch} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <PageHeader
        title={t('clientDashboard.reports')}
        subtitle={t('clientDashboard.reportsSubtitle')}
        actions={
          <Button onClick={handleOpenSelectMasterDialog} className="gap-2 border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600">
            <Plus className="size-4" />
            {t('reports.createReport')}
          </Button>
        }
      />

      {reportsList.length === 0 ? (
        <Card className="border-border dark:border-white/[0.08] p-8 text-center">
          <p className="mb-2 text-lg font-semibold text-muted-foreground">{t('reports.noReports')}</p>
          <p className="text-sm text-muted-foreground">{t('reports.noReportsDescription')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {(reportsList as Array<{
            id: string;
            status: string;
            reason: string;
            description: string;
            notes?: string;
            createdAt: string;
            master?: { user?: { firstName?: string; lastName?: string } };
          }>).map((report) => (
            <Card key={report.id} className="border-border dark:border-white/[0.08]">
              <CardContent className="p-6">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <AlertTriangle className="size-5 text-destructive" />
                      <span className="text-lg font-bold">
                        {report.master?.user?.firstName} {report.master?.user?.lastName}
                      </span>
                      <span
                        className="rounded-md px-2 py-0.5 text-xs font-medium text-white"
                        style={{ backgroundColor: getStatusColor(report.status) }}
                      >
                        {t(`reports.status.${report.status}`)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm">
                    <strong>{t('reports.reason')}:</strong> {report.reason}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{report.description}</p>
                  {report.notes && (
                    <p className="text-sm text-muted-foreground">
                      <strong>{t('reports.adminNotes')}:</strong> {report.notes}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {formatDateTimeString(report.createdAt, locale)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={openSelectMasterDialog} onOpenChange={setOpenSelectMasterDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('reports.selectMaster')}</DialogTitle>
          </DialogHeader>
          {mastersFromLeads.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">{t('reports.noLeads')}</p>
          ) : (
            <ul className="divide-y divide-border">
              {(mastersFromLeads as Array<{ id: string; user?: { firstName?: string; lastName?: string }; category?: { name: string } }>).map((master, index) => (
                <li key={master?.id ?? index}>
                  <button
                    type="button"
                    className="w-full px-2 py-3 text-left text-sm hover:bg-muted/50"
                    onClick={() => master && handleOpenDialog(master)}
                  >
                    <span className="font-medium">
                      {[master?.user?.firstName, master?.user?.lastName].filter(Boolean).join(' ') || t('reports.unknownMaster')}
                    </span>
                    {master?.category && (
                      <span className="ml-2 text-muted-foreground">— {getTranslatedCategoryName(t, master.category)}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <Button onClick={() => setOpenSelectMasterDialog(false)} className="border-0 bg-amber-50 text-amber-700 shadow-sm transition-all hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-800/40">
              {t('common.cancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openDialog} onOpenChange={(open) => !open && setOpenDialog(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('reports.createReport')}</DialogTitle>
          </DialogHeader>
          {selectedMaster && (
            <p className="mb-4 text-sm text-muted-foreground">
              {t('reports.reportingMaster')}:{' '}
              <strong>{selectedMaster.user?.firstName} {selectedMaster.user?.lastName}</strong>
            </p>
          )}
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="report-reason">{t('reports.reason')}</Label>
              <Input
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="report-description">{t('reports.description')}</Label>
              <Textarea
                id="report-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOpenDialog(false)} className="border-0 bg-amber-50 text-amber-700 shadow-sm transition-all hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-800/40">
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCreateReport}
              disabled={createState.isLoading || !reason || !description}
              className="border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600"
            >
              {createState.isLoading ? t('common.loading') : t('reports.submit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
