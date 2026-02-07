import { useState, useMemo } from 'react';
import { useAdminMastersQuery, useAdminUpdateMasterMutation } from '@/features/admin/adminApi';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';

export function useAdminMasters() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [verified, setVerified] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [qText, setQText] = useState('');
  const [selectedMaster, setSelectedMaster] = useState<any>(null);

  const q = useAdminMastersQuery({
    page,
    limit,
    ...(verified ? { verified } : {}),
    ...(featured ? { featured } : {}),
    ...(qText ? { q: qText } : {}),
  } as any);
  const [update, updState] = useAdminUpdateMasterMutation();

  const responseData = q.data?.data || q.data;
  const allMasters = responseData?.items || responseData?.masters || (Array.isArray(responseData) ? responseData : []);
  
  const totalMasters = allMasters.length;
  const verifiedMasters = allMasters.filter((m: any) => m.user?.isVerified || m.isVerified).length;
  const featuredMasters = allMasters.filter((m: any) => m.isFeatured).length;
  const avgRating = allMasters.length > 0
    ? (allMasters.reduce((sum: number, m: any) => sum + (m.avgRating || m.rating || 0), 0) / allMasters.length).toFixed(1)
    : '0.0';

  const mastersData = useMemo(
    () => ({
      items: allMasters,
      meta: responseData?.pagination || responseData?.meta || { 
        total: allMasters.length, 
        page, 
        limit 
      },
    }),
    [allMasters, responseData, page, limit],
  );

  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Category', 'City', 'Tariff', 'Rating', 'Views', 'Verified', 'Created At'];
    const rows = allMasters.map((master: any) => [
      master.id,
      `${master.user?.firstName || ''} ${master.user?.lastName || ''}`.trim() || master.fullName || '-',
      master.user?.email || master.email || '-',
      master.phone || '-',
      master.category?.name || '-',
      master.city?.name || '-',
      String(master.tariffType || master.tariff || master.plan || 'BASIC').toUpperCase(),
      master.avgRating || master.rating || '0',
      master.views || '0',
      master.user?.isVerified || master.isVerified ? 'Yes' : 'No',
      formatDateTimeString(master.createdAt),
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `masters_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Masters exported to CSV');
  };

  const doUpdate = async () => {
    if (!selectedMaster?.id) return;
    try {
      await update({ id: selectedMaster.id } as any).unwrap();
      toast.success('Master updated successfully');
      q.refetch();
      setSelectedMaster(null);
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Update failed');
    }
  };

  const clearFilters = () => {
    setVerified(false);
    setFeatured(false);
    setQText('');
  };

  return {
    page,
    setPage,
    limit,
    setLimit,
    verified,
    setVerified,
    featured,
    setFeatured,
    qText,
    setQText,
    selectedMaster,
    setSelectedMaster,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
    refetch: q.refetch,
    mastersData,
    allMasters,
    statistics: {
      totalMasters,
      verifiedMasters,
      featuredMasters,
      avgRating,
    },
    updateLoading: updState.isLoading,
    exportToCSV,
    doUpdate,
    clearFilters,
  };
}
