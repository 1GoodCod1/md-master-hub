import { useState, useMemo } from 'react';
import { useAuditLogsQuery, useAuditStatsQuery, useAuditStreamQuery } from '@/features/audit/auditApi';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';

export function useAdminAudit() {
  const [tab, setTab] = useState(0);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [streamLimit, setStreamLimit] = useState(50);

  const stats = useAuditStatsQuery({ timeframe } as any);
  const logs = useAuditLogsQuery({ page, limit } as any);
  const stream = useAuditStreamQuery({ limit: streamLimit } as any, { pollingInterval: 5000 });

  const responseData = logs.data?.data || logs.data;
  const allLogs = responseData?.items || responseData?.logs || (Array.isArray(responseData) ? responseData : []);
  const totalLogs = allLogs.length;

  const logsData = useMemo(
    () => ({
      items: allLogs,
      meta: responseData?.pagination || responseData?.meta || { 
        total: allLogs.length, 
        page, 
        limit 
      },
    }),
    [allLogs, responseData, page, limit],
  );

  const streamData = useMemo(() => {
    const data = stream.data?.items || stream.data?.logs || (Array.isArray(stream.data) ? stream.data : []);
    return data.slice(0, streamLimit);
  }, [stream.data, streamLimit]);

  const exportToCSV = () => {
    const headers = ['ID', 'Action', 'Entity', 'Entity ID', 'Actor ID', 'IP', 'User Agent', 'Created At'];
    const rows = allLogs.map((log: any) => [
      log.id,
      log.action,
      log.entity,
      log.entityId || '-',
      log.actorId || '-',
      log.ip || '-',
      log.ua || '-',
      formatDateTimeString(log.createdAt),
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Audit logs exported to CSV');
  };

  return {
    tab,
    setTab,
    selectedLog,
    setSelectedLog,
    timeframe,
    setTimeframe,
    page,
    setPage,
    limit,
    setLimit,
    streamLimit,
    setStreamLimit,
    stats,
    logs,
    stream,
    logsData,
    allLogs,
    totalLogs,
    streamData,
    exportToCSV,
  };
}
