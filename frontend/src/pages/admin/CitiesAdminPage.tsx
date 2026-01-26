import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAdminCities } from '@/hooks/admin/cities/useAdminCities';
import CityUpsertDialog from '@/components/admin/cities/CityUpsertDialog';
import BulkActions from '@/components/admin/common/BulkActions';
import ActiveCell from '@/components/admin/common/ActiveCell';
import ActionsCell from '@/components/admin/common/ActionsCell';

type Row = {
  id: string;
  name?: string;
  slug?: string;
  isActive?: boolean;
  [k: string]: any;
};

export default function CitiesAdminPage() {
  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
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
    bulkIds,
    handleCloseConfirm,
    handleConfirm,
    handleToggle,
    handleDelete,
    handleCreate,
    handleUpdate,
    bulkToggle,
    bulkDelete,
  } = useAdminCities();

  const columns = React.useMemo<GridColDef<Row>[]>(() => {
    const base: GridColDef<Row>[] = [
      { field: 'id', headerName: 'id', minWidth: 220, flex: 1 },
      { field: 'name', headerName: 'name', minWidth: 200, flex: 1 },
      { field: 'slug', headerName: 'slug', minWidth: 200, flex: 1 },
      {
        field: 'isActive',
        headerName: 'active',
        minWidth: 140,
        renderCell: (p) => {
          const id = p.row?.id;
          const checked = Boolean(p.row?.isActive);
          return <ActiveCell id={String(id ?? '')} checked={checked} onToggle={handleToggle} />;
        },
      },
      {
        field: 'actions',
        headerName: 'actions',
        minWidth: 240,
        sortable: false,
        filterable: false,
        renderCell: (p) => {
          const id = p.row?.id;
          const name = p.row?.name;
          return (
            <ActionsCell
              id={String(id ?? '')}
              name={name}
              onEdit={() => setEditRow(p.row as any)}
              onDelete={() => handleDelete(p.row as any)}
            />
          );
        },
      },
    ];
    return base;
  }, [handleToggle, handleDelete, setEditRow]);

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageHeader title="Cities" subtitle="Manage supported cities and visibility" />
      <SectionCard title="Cities" subtitle="Create, edit, toggle and delete">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            gap={1}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
          >
            <Typography variant="subtitle1">List</Typography>
            <BulkActions
              bulkIdsLength={bulkIds.length}
              onCreate={() => setCreateOpen(true)}
              onToggle={bulkToggle}
              onDelete={bulkDelete}
            />
          </Stack>

          <PaginatedDataGrid
            data={data}
            loading={isFetching}
            error={error}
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

        <CityUpsertDialog
          open={createOpen}
          mode="create"
          initial={{ name: '', slug: '', isActive: true }}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
        />

        <CityUpsertDialog
          open={Boolean(editRow)}
          mode="edit"
          initial={{
            name: editRow?.name ?? '',
            slug: editRow?.slug ?? '',
            isActive: Boolean(editRow?.isActive),
          }}
          onClose={() => setEditRow(null)}
          onSubmit={handleUpdate}
        />

        <ConfirmDialog
          open={confirmOpen}
          title={confirmTitle}
          description={confirmDesc}
          confirmColor={confirmColor}
          confirmText={confirmColor === 'error' ? 'Delete' : 'Confirm'}
          isLoading={confirmLoading}
          onClose={handleCloseConfirm}
          onConfirm={handleConfirm}
        />
      </SectionCard>
    </>
  );
}
