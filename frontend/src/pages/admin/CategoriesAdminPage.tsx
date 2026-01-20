import React from 'react';
import {
  Paper,
  Stack,
  Typography,
  Button,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import type { GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { Formik } from 'formik';
import * as Yup from 'yup';
import type { CreateCategoryDto, UpdateCategoryDto } from '@/types';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormikTextField } from '@/components/ui/FormikTextField';
import {
  useCategoriesListQuery,
  useCategoriesToggleMutation,
  useCategoriesDeleteMutation,
  useCategoriesCreateMutation,
  useCategoriesUpdateMutation,
} from '@/features/categories/categoriesApi';

type Row = {
  id: string;
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
  sortOrder?: number;
  [k: string]: any;
};

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  slug: Yup.string().trim().required('Required'),
  description: Yup.string().optional(),
  icon: Yup.string().optional(),
  sortOrder: Yup.number().nullable().transform((v, o) => (o === '' ? null : v)).optional(),
  isActive: Yup.boolean().optional(),
});

function UpsertDialog(props: {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CreateCategoryDto & { sortOrder?: number | null };
  onClose: () => void;
  onSubmit: (values: CreateCategoryDto) => Promise<void>;
}) {
  const { open, mode, initial, onClose, onSubmit } = props;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>
        {mode === 'create' ? 'Create category' : 'Edit category'}
      </DialogTitle>
      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={Schema}
        onSubmit={async (values, helpers) => {
          try {
            await onSubmit(values);
            helpers.setSubmitting(false);
            onClose();
          } catch {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, isSubmitting, submitForm, setFieldValue }) => (
          <>
            <DialogContent sx={{ pt: 2 }}>
              <Stack gap={2}>
                <FormikTextField label="Name" name="name" placeholder="Plumber" />
                <FormikTextField label="Slug" name="slug" placeholder="plumber" />
                <FormikTextField
                  label="Description"
                  name="description"
                  placeholder="Optional description..."
                  multiline
                  minRows={3}
                />
                <FormikTextField label="Icon" name="icon" placeholder="Optional icon url/name" />
                <FormikTextField label="Sort order" name="sortOrder" type="number" />
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(values.isActive)}
                      onChange={(e) => setFieldValue('isActive', e.target.checked)}
                    />
                  }
                  label="Active"
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={submitForm} variant="contained" disabled={isSubmitting}>
                {mode === 'create' ? 'Create' : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
}

export default function CategoriesAdminPage() {
  const q = useCategoriesListQuery();
  const [toggle] = useCategoriesToggleMutation();
  const [del] = useCategoriesDeleteMutation();
  const [create] = useCategoriesCreateMutation();
  const [update] = useCategoriesUpdateMutation();

  const [selection, setSelection] = React.useState<GridRowSelectionModel>([]);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editRow, setEditRow] = React.useState<Row | null>(null);

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmTitle, setConfirmTitle] = React.useState('');
  const [confirmDesc, setConfirmDesc] = React.useState<string | undefined>(undefined);
  const [confirmColor, setConfirmColor] = React.useState<'primary' | 'error'>('primary');
  const confirmActionRef = React.useRef<null | (() => Promise<void>)>(null);
  const [confirmLoading, setConfirmLoading] = React.useState(false);

  const openConfirm = (opts: {
    title: string;
    description?: string;
    color?: 'primary' | 'error';
    action: () => Promise<void>;
  }) => {
    setConfirmTitle(opts.title);
    setConfirmDesc(opts.description);
    setConfirmColor(opts.color ?? 'primary');
    confirmActionRef.current = opts.action;
    setConfirmOpen(true);
  };

  const columns = React.useMemo<GridColDef<Row>[]>(() => {
    const base: GridColDef<Row>[] = [
      { field: 'id', headerName: 'id', minWidth: 220, flex: 1 },
      { field: 'name', headerName: 'name', minWidth: 160, flex: 1 },
      { field: 'slug', headerName: 'slug', minWidth: 180, flex: 1 },
      {
        field: 'isActive',
        headerName: 'active',
        minWidth: 140,
        renderCell: (p) => {
          const id = p.row?.id;
          const checked = Boolean(p.row?.isActive);
          if (!id) return <span />;
          return (
            <FormControlLabel
              control={
                <Switch
                  checked={checked}
                  onChange={async () => {
                    try {
                      await toggle({ id: String(id) }).unwrap();
                      toast.success('Updated');
                      q.refetch();
                    } catch {
                      toast.error('Update failed');
                    }
                  }}
                />
              }
              label=""
            />
          );
        },
      },
      { field: 'sortOrder', headerName: 'sortOrder', minWidth: 140 },
      {
        field: 'actions',
        headerName: 'actions',
        minWidth: 240,
        sortable: false,
        filterable: false,
        renderCell: (p) => {
          const id = p.row?.id;
          if (!id) return <span />;
          return (
            <Stack direction="row" gap={1}>
              <Button size="small" onClick={() => setEditRow(p.row as any)}>
                Edit
              </Button>
              <Button
                size="small"
                color="error"
                onClick={() => {
                  openConfirm({
                    title: `Delete category “${String((p.row as any)?.name ?? id)}”?`,
                    description: 'This action cannot be undone.',
                    color: 'error',
                    action: async () => {
                      await del({ id: String(id) }).unwrap();
                      toast.success('Deleted');
                      q.refetch();
                    },
                  });
                }}
              >
                Delete
              </Button>
            </Stack>
          );
        },
      },
    ];
    return base;
  }, [del, toggle]);

  const bulkIds = React.useMemo(() => selection.map((x) => String(x)), [selection]);

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const bulkToggle = async () => {
    if (!bulkIds.length) return;
    const t = toast.loading(`Toggling ${bulkIds.length}...`);
    try {
      for (const id of bulkIds) await toggle({ id }).unwrap();
      toast.success('Bulk toggled', { id: t });
      setSelection([]);
      q.refetch();
    } catch {
      toast.error('Bulk toggle failed', { id: t });
    }
  };

  const bulkDelete = () => {
    if (!bulkIds.length) return;
    openConfirm({
      title: `Delete ${bulkIds.length} categories?`,
      description: 'This action cannot be undone.',
      color: 'error',
      action: async () => {
        const t = toast.loading(`Deleting ${bulkIds.length}...`);
        try {
          for (const id of bulkIds) await del({ id }).unwrap();
          toast.success('Bulk deleted', { id: t });
          setSelection([]);
          q.refetch();
        } catch {
          toast.error('Bulk delete failed', { id: t });
          throw new Error('bulk delete failed');
        }
      },
    });
  };

  return (
    <>
      <PageHeader title="Categories" subtitle="Manage categories and visibility" />
      <SectionCard title="Categories" subtitle="Create, edit, toggle and delete">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            gap={1}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
          >
            <Typography variant="subtitle1">List</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Button variant="contained" onClick={() => setCreateOpen(true)}>
                Create
              </Button>
              <Divider flexItem orientation="vertical" sx={{ display: { xs: 'none', sm: 'block' } }} />
              <Button onClick={bulkToggle} disabled={!bulkIds.length}>
                Toggle selected
              </Button>
              <Button color="error" onClick={bulkDelete} disabled={!bulkIds.length}>
                Delete selected
              </Button>
            </Stack>
          </Stack>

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
          initial={{ name: '', slug: '', description: '', icon: '', isActive: true, sortOrder: 0 }}
          onClose={() => setCreateOpen(false)}
          onSubmit={async (values) => {
            await create(values).unwrap();
            toast.success('Created');
            q.refetch();
          }}
        />

        <UpsertDialog
          open={Boolean(editRow)}
          mode="edit"
          initial={{
            name: editRow?.name ?? '',
            slug: editRow?.slug ?? '',
            description: editRow?.description ?? '',
            icon: editRow?.icon ?? '',
            isActive: Boolean(editRow?.isActive),
            sortOrder: (editRow?.sortOrder ?? 0) as any,
          }}
          onClose={() => setEditRow(null)}
          onSubmit={async (values) => {
            if (!editRow?.id) return;
            const body: UpdateCategoryDto = { ...values };
            await update({ id: String(editRow.id), body }).unwrap();
            toast.success('Saved');
            q.refetch();
            setEditRow(null);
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
          onConfirm={async () => {
            const act = confirmActionRef.current;
            if (!act) return;
            setConfirmLoading(true);
            try {
              await act();
              setConfirmOpen(false);
            } catch {
              // errors are toasted in the action
            } finally {
              setConfirmLoading(false);
            }
          }}
        />
      </SectionCard>
    </>
  );
}
