import { useState, useMemo } from 'react';
import { useAdminPaymentsQuery } from '@/features/admin/adminApi';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';

export function useAdminPayments() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<string>('');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const q = useAdminPaymentsQuery({ 
    page, 
    limit, 
    status: status || undefined 
  } as any);

  const responseData = q.data?.data || q.data;
  const allPayments = responseData?.items || responseData?.payments || (Array.isArray(responseData) ? responseData : []);
  
  const totalPayments = allPayments.length;
  const paidPayments = allPayments.filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED').length;
  const pendingPayments = allPayments.filter((p: any) => p.status === 'PENDING').length;
  const failedPayments = allPayments.filter((p: any) => p.status === 'FAILED').length;
  const totalRevenue = allPayments
    .filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED')
    .reduce((sum: number, p: any) => sum + (parseFloat(p.amount) || 0), 0);

  const paymentsData = useMemo(
    () => ({
      items: allPayments,
      meta: responseData?.pagination || responseData?.meta || { 
        total: allPayments.length, 
        page, 
        limit 
      },
    }),
    [allPayments, responseData, page, limit],
  );

  const exportToCSV = () => {
    const headers = ['ID', 'Status', 'Master', 'Tariff', 'Amount', 'Currency', 'Created At'];
    const rows = allPayments.map((payment: any) => [
      payment.id,
      payment.status,
      payment.master ? `${payment.master.user?.firstName || ''} ${payment.master.user?.lastName || ''}`.trim() : '-',
      payment.tariffType || payment.plan || payment.type || '-',
      payment.amount || '0',
      payment.currency || 'MDL',
      formatDateTimeString(payment.createdAt),
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payments_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Payments exported to CSV');
  };

  const clearFilters = () => {
    setStatus('');
  };

  return {
    page,
    setPage,
    limit,
    setLimit,
    status,
    setStatus,
    selectedPayment,
    setSelectedPayment,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
    refetch: q.refetch,
    paymentsData,
    allPayments,
    statistics: {
      totalPayments,
      paidPayments,
      pendingPayments,
      failedPayments,
      totalRevenue,
    },
    exportToCSV,
    clearFilters,
  };
}
