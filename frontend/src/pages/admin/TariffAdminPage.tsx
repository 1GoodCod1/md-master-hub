import React from 'react';
import { Paper } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAdminTariffs } from '@/hooks/admin/tariffs/useAdminTariffs';
import UpsertDialog from '@/components/admin/tariffs/UpsertDialog';
import BulkActions from '@/components/admin/tariffs/BulkActions';
import TypeCell from '@/components/admin/tariffs/TypeCell';
import FeaturesCell from '@/components/admin/tariffs/FeaturesCell';
import ActiveCell from '@/components/admin/tariffs/ActiveCell';
import ActionsCell from '@/components/admin/tariffs/ActionsCell';
import type { Tariff, UpdateTariffDto } from '@/features/tariffs/tariffsApi';

type Row = Tariff & {
  [k: string]: any;
};

export default function TariffAdminPage() {
  const {
    q,
    selection,
    setSelection,
    createOpen,
    setCreateOpen,
    editRow,
    setEditRow,
    confirmOpen,
    confirmTitle,
    confirmDesc,
    confirmColor,
    confirmLoading,
    setConfirmOpen,
    bulkIds,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleBulkDelete,
    handleConfirm,
  } = useAdminTariffs();

  const columns = React.useMemo<GridColDef<Row>[]>(() => {
    const base: GridColDef<Row>[] = [
      { field: 'id', headerName: 'ID', minWidth: 220, flex: 1 },
      { field: 'name', headerName: 'Name', minWidth: 160, flex: 1 },
      {
        field: 'type',
        headerName: 'Type',
        minWidth: 120,
        renderCell: (p) => <TypeCell type={p.row?.type} />,
      },
      { field: 'price', headerName: 'Price', minWidth: 140 },
      { field: 'amount', headerName: 'Amount', minWidth: 100, type: 'number' },
      { field: 'days', headerName: 'Days', minWidth: 80, type: 'number' },
      {
        field: 'features',
        headerName: 'Features',
        minWidth: 300,
        flex: 1,
        renderCell: (p) => <FeaturesCell features={p.row?.features} />,
      },
      {
        field: 'isActive',
        headerName: 'Active',
        minWidth: 100,
        renderCell: (p) => {
          const id = p.row?.id;
          if (!id) return <span />;
          return <ActiveCell isActive={p.row?.isActive} />;
        },
      },
      { field: 'sortOrder', headerName: 'Sort Order', minWidth: 100, type: 'number' },
      {
        field: 'actions',
        headerName: 'Actions',
        minWidth: 180,
        sortable: false,
        filterable: false,
        renderCell: (p) => {
          const id = p.row?.id;
          if (!id) return <span />;
          return (
            <ActionsCell
              id={String(id)}
              name={String((p.row as any)?.name ?? id)}
              onEdit={setEditRow}
              onDelete={handleDelete}
              row={p.row as any}
            />
          );
        },
      },
    ];
    return base;
  }, [handleDelete, setEditRow]);

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  return (
    <>
      <PageHeader title="Tariffs" subtitle="Manage tariff plans and pricing" />
      <SectionCard title="Tariffs" subtitle="Create, edit, and delete tariff plans">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <BulkActions
            bulkIdsLength={bulkIds.length}
            onCreate={() => setCreateOpen(true)}
            onBulkDelete={handleBulkDelete}
          />

          <PaginatedDataGrid
            data={q.data}
            loading={q.isFetching}
            error={q.error}
            page={1}
            limit={100}
            columns={columns as any}
            onPageChange={() => {}}
            height={620}
            dataGridProps={{
              checkboxSelection: true,
              disableRowSelectionOnClick: true,
              rowSelectionModel: selection,
              onRowSelectionModelChange: (m) => setSelection(m),
            }}
          />
        </Paper>

        <UpsertDialog
          open={createOpen}
          mode="create"
          initial={{
            name: '',
            type: 'BASIC',
            price: '',
            amount: 0,
            days: 30,
            stripePriceId: '',
            description: '',
            features: [],
            isActive: true,
            sortOrder: 0,
          }}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
        />

        <UpsertDialog
          open={Boolean(editRow)}
          mode="edit"
          initial={{
            name: editRow?.name ?? '',
            type: (editRow?.type as 'BASIC' | 'VIP' | 'PREMIUM') ?? 'BASIC',
            price: editRow?.price ?? '',
            amount: Number(editRow?.amount) ?? 0,
            days: editRow?.days ?? 30,
            stripePriceId: editRow?.stripePriceId ?? '',
            description: editRow?.description ?? '',
            features: Array.isArray(editRow?.features) 
              ? editRow.features 
              : (typeof editRow?.features === 'string' ? JSON.parse(editRow.features) : []),
            isActive: Boolean(editRow?.isActive),
            sortOrder: (editRow?.sortOrder ?? 0) as any,
          }}
          onClose={() => setEditRow(null)}
          onSubmit={async (values) => {
            if (!editRow?.id) return;
            const body: UpdateTariffDto = { ...values };
            await handleUpdate(String(editRow.id), body);
          }}
        />

        <ConfirmDialog
          open={confirmOpen}
          title={confirmTitle}
          description={confirmDesc}
          confirmColor={confirmColor}
          confirmText={confirmColor === 'error' ? 'Delete' : 'Confirm'}
          isLoading={confirmLoading}
          onClose={() => {
            if (confirmLoading) return;
            setConfirmOpen(false);
          }}
          onConfirm={handleConfirm}
        />
      </SectionCard>
    </>
  );
}
