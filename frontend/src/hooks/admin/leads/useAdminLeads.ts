import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadLeads } from '@/features/socket/socketSlice';
import { useAdminLeadsQuery } from '@/features/admin/adminApi';
import { useLeadsUpdateStatusMutation } from '@/features/leads/leadsApi';
import { LEAD_STATUS_OPTIONS, type LeadStatus } from '@/types/leads';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';

export const STATUS_OPTIONS = LEAD_STATUS_OPTIONS;
export type StatusOption = LeadStatus;

export function useAdminLeads() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [selection, setSelection] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<StatusOption>('IN_PROGRESS');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const recent = useAppSelector((s) => s.socket.recent.leads);
  const isRecent = useCallback(
    (id: any) => {
      const key = String(id ?? '');
      const ts = (recent as any)?.[key];
      if (!ts) return false;
      return Date.now() - ts < 2 * 60 * 1000;
    },
    [recent],
  );

  useEffect(() => {
    dispatch(clearUnreadLeads());
  }, [dispatch]);

  const q = useAdminLeadsQuery({
    page,
    limit,
    ...(status ? { status } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
  } as any);
  const [updateStatus, upd] = useLeadsUpdateStatusMutation();

  const responseData = q.data?.data || q.data;
  const allLeads = responseData?.items || responseData?.leads || (Array.isArray(responseData) ? responseData : []);
  const totalLeads = allLeads.length;
  const newLeads = allLeads.filter((l: any) => l.status === 'NEW').length;
  const inProgressLeads = allLeads.filter((l: any) => l.status === 'IN_PROGRESS').length;
  const closedLeads = allLeads.filter((l: any) => l.status === 'CLOSED').length;
  const premiumLeads = allLeads.filter((l: any) => l.isPremium).length;

  const leadsData = useMemo(
    () => ({
      items: allLeads,
      meta: responseData?.pagination || responseData?.meta || { total: allLeads.length, page, limit },
    }),
    [allLeads, responseData, page, limit],
  );

  const exportToCSV = () => {
    const headers = ['ID', 'Status', 'Client Name', 'Phone', 'Master', 'Message', 'Premium', 'Created At'];
    const rows = allLeads.map((lead: any) => [
      lead.id,
      lead.status,
      lead.clientName || lead.name || '-',
      lead.clientPhone || lead.phone || '-',
      lead.master ? `${lead.master.user?.firstName || ''} ${lead.master.user?.lastName || ''}`.trim() : '-',
      lead.message || '-',
      lead.isPremium ? 'Yes' : 'No',
      formatDateTimeString(lead.createdAt),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Leads exported to CSV');
  };

  const applyBulkStatus = async () => {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Updating ${selection.length} lead(s)...`);
    try {
      for (const id of selection) {
        await updateStatus({ id, body: { status: bulkStatus } } as any).unwrap();
      }
      toast.success('Updated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  };

  const clearFilters = () => {
    setStatus('');
    setDateFrom('');
    setDateTo('');
  };

  return {
    page,
    setPage,
    limit,
    setLimit,
    status,
    setStatus,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    selection,
    setSelection,
    bulkStatus,
    setBulkStatus,
    selectedLead,
    setSelectedLead,
    confirmOpen,
    setConfirmOpen,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
    refetch: q.refetch,
    leadsData,
    allLeads,
    statistics: {
      totalLeads,
      newLeads,
      inProgressLeads,
      closedLeads,
      premiumLeads,
    },
    isRecent,
    updateStatusLoading: upd.isLoading,
    exportToCSV,
    applyBulkStatus,
    clearFilters,
  };
}
