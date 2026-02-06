import { useState, useMemo, useRef } from 'react';
import type { GridRowSelectionModel } from '@/types/dataGrid';
import {
  useGetTariffsQuery,
  useDeleteTariffMutation,
  useCreateTariffMutation,
  useUpdateTariffMutation,
  type Tariff,
  type CreateTariffDto,
  type UpdateTariffDto,
} from '@/features/tariffs/tariffsApi';
import toast from 'react-hot-toast';

type Row = Tariff & {
  [k: string]: any;
};

export function useAdminTariffs() {
  const q = useGetTariffsQuery();
  const [del] = useDeleteTariffMutation();
  const [create] = useCreateTariffMutation();
  const [update] = useUpdateTariffMutation();

  const [selection, setSelection] = useState<GridRowSelectionModel>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editRow, setEditRow] = useState<Row | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmDesc, setConfirmDesc] = useState<string | undefined>(undefined);
  const [confirmColor, setConfirmColor] = useState<'primary' | 'error'>('primary');
  const confirmActionRef = useRef<null | (() => Promise<void>)>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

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

  const bulkIds = useMemo(() => selection.map((x) => String(x)), [selection]);

  const handleCreate = async (values: CreateTariffDto) => {
    await create(values).unwrap();
    toast.success('Created');
    q.refetch();
  };

  const handleUpdate = async (id: string, values: UpdateTariffDto) => {
    await update({ id, data: values }).unwrap();
    toast.success('Saved');
    q.refetch();
    setEditRow(null);
  };

  const handleDelete = async (id: string, name?: string) => {
    openConfirm({
      title: `Delete tariff "${name ?? id}"?`,
      description: 'This action cannot be undone.',
      color: 'error',
      action: async () => {
        await del(id).unwrap();
        toast.success('Deleted');
        q.refetch();
      },
    });
  };

  const handleBulkDelete = () => {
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

  const handleConfirm = async () => {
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
  };

  return {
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
  };
}
