import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Fade, useTheme } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAdminUsers } from '@/hooks/admin/users/useAdminUsers';
import StatisticsCards from '@/components/admin/users/StatisticsCards';
import UsersFilters from '@/components/admin/users/UsersFilters';
import UserDetailsDialog from '@/components/admin/users/UserDetailsDialog';
import ConfirmationDialog from '@/components/admin/users/ConfirmationDialog';
import UserCell from '@/components/admin/users/UserCell';
import RoleCell from '@/components/admin/users/RoleCell';
import StatusCell from '@/components/admin/users/StatusCell';
import CreatedAtCell from '@/components/admin/users/CreatedAtCell';
import ActionsCell from '@/components/admin/users/ActionsCell';

export default function UsersPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [selected, setSelected] = useState<any>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    action: 'verify' | 'ban' | null;
    user: any;
  }>({
    open: false,
    action: null,
    user: null,
  });

  const {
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
    isLoading,
    isError,
    error,
    refetch,
    usersData,
    allUsers,
    statistics,
    handleVerify,
    handleBan,
    exportToCSV,
  } = useAdminUsers();

  const handleOpenConfirmDialog = (action: 'verify' | 'ban', user: any) => {
    setConfirmDialog({
      open: true,
      action,
      user,
    });
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialog({
      open: false,
      action: null,
      user: null,
    });
  };

  const handleConfirmAction = async () => {
    const { action, user } = confirmDialog;
    if (!action || !user) return;

    if (action === 'verify') {
      await handleVerify(user.id, user.isVerified);
    } else if (action === 'ban') {
      await handleBan(user.id, user.isBanned);
    }
    handleCloseConfirmDialog();
  };

  const columns: GridColDef[] = [
    {
      field: 'email',
      headerName: t('admin.users.user'),
      flex: 1,
      minWidth: 250,
      renderCell: (params: any) => <UserCell user={params.row} />,
    },
    {
      field: 'role',
      headerName: t('admin.users.role'),
      width: 140,
      cellClassName: 'role-cell',
      renderCell: (params: any) => <RoleCell role={params.value} />,
    },
    {
      field: 'isVerified',
      headerName: t('admin.users.status'),
      width: 160,
      cellClassName: 'status-cell',
      renderCell: (params: any) => (
        <StatusCell isVerified={Boolean(params.value)} isBanned={Boolean(params.row.isBanned)} />
      ),
    },
    {
      field: 'createdAt',
      headerName: t('admin.users.created'),
      width: 180,
      renderCell: (params: any) => <CreatedAtCell createdAt={params?.row?.createdAt} />,
      sortable: false,
    },
    {
      field: 'actions',
      headerName: t('admin.users.actions'),
      width: 140,
      sortable: false,
      renderCell: (params: any) => (
        <ActionsCell
          user={params.row}
          onVerify={(user) => handleOpenConfirmDialog('verify', user)}
          onBan={(user) => handleOpenConfirmDialog('ban', user)}
        />
      ),
    },
  ];

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title={t('admin.users.title')} subtitle={t('admin.users.subtitle')} />

        <StatisticsCards
          totalUsers={statistics.totalUsers}
          activeUsers={statistics.activeUsers}
          pendingUsers={statistics.pendingUsers}
          blockedUsers={statistics.blockedUsers}
        />

        <SectionCard
          title={t('admin.users.filters')}
          actions={
            <UsersFilters
              qText={qText}
              role={role}
              verified={verified}
              banned={banned}
              allUsersLength={allUsers.length}
              onQTextChange={setQText}
              onRoleChange={setRole}
              onVerifiedChange={setVerified}
              onBannedChange={setBanned}
              onExport={exportToCSV}
            />
          }
        >
          <PaginatedDataGrid
            data={usersData}
            loading={isLoading}
            error={error}
            page={page}
            limit={limit}
            onPageChange={(p, l) => {
              setPage(p);
              setLimit(l);
            }}
            columns={columns}
            dataGridProps={{
              onRowDoubleClick: (p: any) => setSelected(p.row),
              rowHeight: 80,
              disableRowSelectionOnClick: true,
              getRowClassName: (params: any) => (params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row'),
              sx: {
                '& .MuiDataGrid-cell': {
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'default',
                  py: 1.5,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    cursor: 'default',
                  },
                  '&:focus': {
                    outline: 'none',
                  },
                },
                '& .MuiDataGrid-row': {
                  cursor: 'default',
                  minHeight: '80px !important',
                  maxHeight: '80px !important',
                  '&:hover': {
                    cursor: 'pointer',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  },
                  '&.Mui-selected': {
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.12)' : 'rgba(74, 144, 226, 0.12)',
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.15)',
                    },
                  },
                  '&.even-row': {
                    bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
                  },
                },
                '& .MuiDataGrid-columnHeaders': {
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                  borderBottom: '2px solid',
                  borderColor: isDark ? 'rgba(255, 138, 80, 0.3)' : 'rgba(74, 144, 226, 0.3)',
                  minHeight: '56px !important',
                  maxHeight: '56px !important',
                },
                '& .MuiDataGrid-columnHeader': {
                  '&:focus': {
                    outline: 'none',
                  },
                  '&:focus-within': {
                    outline: 'none',
                  },
                },
                '& .role-cell, & .status-cell, & .created-cell': {
                  justifyContent: 'center',
                },
                '& .MuiDataGrid-virtualScroller': {
                  marginTop: '56px !important',
                },
              },
            }}
          />
        </SectionCard>

        <UserDetailsDialog
          open={Boolean(selected)}
          user={selected}
          onClose={() => setSelected(null)}
          onVerify={() => {
            handleOpenConfirmDialog('verify', selected);
            setSelected(null);
          }}
          onBan={() => {
            handleOpenConfirmDialog('ban', selected);
            setSelected(null);
          }}
        />

        <ConfirmationDialog
          open={confirmDialog.open}
          action={confirmDialog.action}
          user={confirmDialog.user}
          onClose={handleCloseConfirmDialog}
          onConfirm={handleConfirmAction}
        />
      </Box>
    </Fade>
  );
}
