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
  MenuItem,
  Chip,
  Box,
} from '@mui/material';
import type { GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormikTextField } from '@/components/ui/FormikTextField';
import {
  useGetTariffsQuery,
  useDeleteTariffMutation,
  useCreateTariffMutation,
  useUpdateTariffMutation,
  type Tariff,
  type CreateTariffDto,
  type UpdateTariffDto,
} from '@/features/tariffs/tariffsApi';

type Row = Tariff & {
  [k: string]: any;
};

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  type: Yup.string().oneOf(['BASIC', 'VIP', 'PREMIUM']).required('Required'),
  price: Yup.string().trim().required('Required'),
  amount: Yup.number().positive().required('Required'),
  days: Yup.number().positive().optional(),
  stripePriceId: Yup.string().optional(),
  description: Yup.string().optional(),
  features: Yup.array().of(Yup.string()).min(1, 'At least one feature required').required('Required'),
  isActive: Yup.boolean().optional(),
  sortOrder: Yup.number().nullable().transform((v, o) => (o === '' ? null : v)).optional(),
});

function UpsertDialog(props: {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CreateTariffDto & { sortOrder?: number | null; features?: string[] };
  onClose: () => void;
  onSubmit: (values: CreateTariffDto) => Promise<void>;
}) {
  const { open, mode, initial, onClose, onSubmit } = props;
  const [featuresText, setFeaturesText] = React.useState(
    initial.features?.join('\n') || ''
  );

  // Обновляем featuresText когда меняется initial (например, при открытии редактирования)
  React.useEffect(() => {
    setFeaturesText(initial.features?.join('\n') || '');
  }, [initial.features]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 800 }}>
        {mode === 'create' ? 'Create tariff' : 'Edit tariff'}
      </DialogTitle>
      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={Schema}
        onSubmit={async (values, helpers) => {
          try {
            const features = featuresText.split('\n').filter((f) => f.trim());
            await onSubmit({ ...values, features });
            helpers.setSubmitting(false);
            onClose();
          } catch {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, isSubmitting, submitForm, setFieldValue, errors, touched }) => (
          <>
            <DialogContent sx={{ pt: 2 }}>
              <Stack gap={2}>
                <FormikTextField label="Name" name="name" placeholder="VIP Plan" />
                <FormikTextField
                  label="Type"
                  name="type"
                  select
                  fullWidth
                >
                  <MenuItem value="BASIC">BASIC</MenuItem>
                  <MenuItem value="VIP">VIP</MenuItem>
                  <MenuItem value="PREMIUM">PREMIUM</MenuItem>
                </FormikTextField>
                <FormikTextField label="Price (display)" name="price" placeholder="199 MDL / month" />
                <FormikTextField label="Amount (numeric)" name="amount" type="number" placeholder="199" />
                <FormikTextField label="Days" name="days" type="number" placeholder="30" />
                <FormikTextField label="Stripe Price ID" name="stripePriceId" placeholder="price_xxx" />
                <FormikTextField
                  label="Description"
                  name="description"
                  placeholder="Optional description..."
                  multiline
                  minRows={2}
                />
                <FormikTextField
                  label="Features (one per line)"
                  name="features"
                  multiline
                  minRows={5}
                  value={featuresText}
                  onChange={(e) => {
                    setFeaturesText(e.target.value);
                    const features = e.target.value.split('\n').filter((f) => f.trim());
                    setFieldValue('features', features);
                  }}
                  error={touched.features && Boolean(errors.features)}
                  helperText={touched.features && errors.features ? String(errors.features) : 'Enter one feature per line'}
                />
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

export default function TariffAdminPage() {
  const q = useGetTariffsQuery();
  const [del] = useDeleteTariffMutation();
  const [create] = useCreateTariffMutation();
  const [update] = useUpdateTariffMutation();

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
      { field: 'id', headerName: 'ID', minWidth: 220, flex: 1 },
      { field: 'name', headerName: 'Name', minWidth: 160, flex: 1 },
      {
        field: 'type',
        headerName: 'Type',
        minWidth: 120,
        renderCell: (p) => {
          const type = p.row?.type;
          const color = type === 'VIP' ? 'error' : type === 'PREMIUM' ? 'warning' : 'default';
          return <Chip label={type} color={color} size="small" />;
        },
      },
      { field: 'price', headerName: 'Price', minWidth: 140 },
      { field: 'amount', headerName: 'Amount', minWidth: 100, type: 'number' },
      { field: 'days', headerName: 'Days', minWidth: 80, type: 'number' },
      {
        field: 'features',
        headerName: 'Features',
        minWidth: 300,
        flex: 1,
        renderCell: (p) => {
          const features = Array.isArray(p.row?.features) ? p.row.features : [];
          if (features.length === 0) return <span style={{ color: '#999' }}>No features</span>;
          return (
            <Box sx={{ py: 0.5, width: '100%' }}>
              {features.map((feature: string, idx: number) => (
                <Box
                  key={idx}
                  sx={{
                    fontSize: '0.875rem',
                    py: 0.25,
                    borderBottom: idx < features.length - 1 ? '1px solid' : 'none',
                    borderColor: 'divider',
                  }}
                >
                  • {feature}
                </Box>
              ))}
            </Box>
          );
        },
      },
      {
        field: 'isActive',
        headerName: 'Active',
        minWidth: 100,
        renderCell: (p) => {
          const id = p.row?.id;
          const checked = Boolean(p.row?.isActive);
          if (!id) return <span />;
          return (
            <Chip
              label={checked ? 'Active' : 'Inactive'}
              color={checked ? 'success' : 'default'}
              size="small"
            />
          );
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
            <Stack direction="row" gap={1}>
              <Button size="small" onClick={() => setEditRow(p.row as any)}>
                Edit
              </Button>
              <Button
                size="small"
                color="error"
                onClick={() => {
                  openConfirm({
                    title: `Delete tariff "${String((p.row as any)?.name ?? id)}"?`,
                    description: 'This action cannot be undone.',
                    color: 'error',
                    action: async () => {
                      await del(String(id)).unwrap();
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
  }, [del, q]);

  const bulkIds = React.useMemo(() => selection.map((x) => String(x)), [selection]);

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const bulkDelete = () => {
    if (!bulkIds.length) return;
    openConfirm({
      title: `Delete ${bulkIds.length} tariffs?`,
      description: 'This action cannot be undone.',
      color: 'error',
      action: async () => {
        const t = toast.loading(`Deleting ${bulkIds.length}...`);
        try {
          for (const id of bulkIds) await del(id).unwrap();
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
      <PageHeader title="Tariffs" subtitle="Manage tariff plans and pricing" />
      <SectionCard title="Tariffs" subtitle="Create, edit, and delete tariff plans">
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
            await update({ id: String(editRow.id), data: body }).unwrap();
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
