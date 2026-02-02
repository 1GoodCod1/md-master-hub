import { useState } from 'react';
import { useAdminUsersQuery } from '@/features/admin/adminApi';
import { useUsersToggleVerifyMutation, useUsersToggleBanMutation } from '@/features/users/usersApi';
import { formatDateTimeString } from '@/utils/date';
import toast from 'react-hot-toast';

export function useAdminUsers() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [role, setRole] = useState<string>('');
  const [verified, setVerified] = useState<boolean | null>(null);
  const [banned, setBanned] = useState<boolean | null>(null);
  const [qText, setQText] = useState<string>('');

  const q = useAdminUsersQuery(
    {
      page,
      limit,
      ...(role ? { role } : {}),
      ...(verified !== null ? { verified: String(verified) } : {}),
      ...(banned !== null ? { banned: String(banned) } : {}),
      ...(qText ? { q: qText } : {}),
    } as any,
    {
      refetchOnMountOrArgChange: true,
    },
  );

  const [verify] = useUsersToggleVerifyMutation();
  const [ban] = useUsersToggleBanMutation();

  // Преобразуем данные для PaginatedDataGrid
  const responseData = q.data?.data || q.data;
  const usersData = responseData?.users
    ? {
        items: responseData.users,
        meta: responseData.pagination || { total: responseData.users.length, page, limit },
      }
    : responseData;

  // Calculate statistics
  const allUsers = usersData?.items || [];
  const totalUsers = allUsers.length;
  const activeUsers = allUsers.filter((u: any) => u.isVerified && !u.isBanned).length;
  const pendingUsers = allUsers.filter((u: any) => !u.isVerified && !u.isBanned).length;
  const blockedUsers = allUsers.filter((u: any) => u.isBanned).length;

  const handleVerify = async (userId: string, isVerified: boolean) => {
    try {
      await verify({ id: userId } as any).unwrap();
      toast.success(isVerified ? 'User unverified successfully' : 'User verified successfully');
      await q.refetch();
    } catch (err: any) {
      toast.error(err?.data?.message ?? err?.message ?? 'Action failed');
    }
  };

  const handleBan = async (userId: string, isBanned: boolean) => {
    try {
      await ban({ id: userId } as any).unwrap();
      toast.success(isBanned ? 'User unbanned successfully' : 'User banned successfully');
      await q.refetch();
    } catch (err: any) {
      toast.error(err?.data?.message ?? err?.message ?? 'Action failed');
    }
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Email', 'Role', 'Status', 'Created At', 'Last Login'];
    const rows = allUsers.map((user: any) => [
      user.id,
      user.email,
      user.role,
      user.isVerified && !user.isBanned ? 'Active' : user.isBanned ? 'Blocked' : 'Pending',
      formatDateTimeString(user.createdAt),
      user.lastLoginAt ? formatDateTimeString(user.lastLoginAt) : 'Never',
    ]);

    const csvContent = [headers.join(','), ...rows.map((row: any[]) => row.map((cell: any) => `"${cell}"`).join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Users exported to CSV');
  };

  return {
    page,
    setPage,
    limit,
    setLimit,
    role,
    setRole,
    verified,
    setVerified,
    banned,
    setBanned,
    qText,
    setQText,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
    refetch: q.refetch,
    usersData,
    allUsers,
    statistics: {
      totalUsers,
      activeUsers,
      pendingUsers,
      blockedUsers,
    },
    handleVerify,
    handleBan,
    exportToCSV,
  };
}
