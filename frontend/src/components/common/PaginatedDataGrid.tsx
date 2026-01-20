import React from 'react';
import { DataGrid, type GridColDef, type GridPaginationModel, type DataGridProps } from '@mui/x-data-grid';
import { Alert, Box } from '@mui/material';
import { pickPagination } from '@/types/pagination';
import { DataGridToolbar } from './DataGridToolbar';

type Extracted = {
  rows: any[];
  total?: number;
  page?: number;
  limit?: number;
};

function firstArrayInObject(obj: any): any[] | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of Object.keys(obj)) {
    const v = (obj as any)[k];
    if (Array.isArray(v)) return v;
  }
  return undefined;
}

export function extractPaged(data: any, fallbackPage = 1, fallbackLimit = 20): Extracted {
  if (Array.isArray(data)) return { 
    rows: data, total: data.length, page: fallbackPage, limit: fallbackLimit 
  };
  if (!data || typeof data !== 'object') return { 
    rows: [], total: 0, page: fallbackPage, limit: fallbackLimit 
  };
  const p = pickPagination(data);
  if (p.rows.length) return { rows: p.rows, total: p.total, page: p.page ?? fallbackPage, limit: p.limit ?? fallbackLimit };

  const rows = firstArrayInObject(data) || [];
  return { rows, total: rows.length, page: fallbackPage, limit: fallbackLimit };
}

function inferId(row: any, index: number): string | number {
  return row?.id ?? row?._id ?? row?.uuid ?? row?.userId ?? row?.masterId ?? index;
}

export function inferColumns(rows: any[], preferred: string[] = []): GridColDef[] {
  const sample = rows?.[0];
  if (!sample || typeof sample !== 'object') return [];
  const keys = Object.keys(sample);
  const ordered = [...preferred.filter((k) => keys.includes(k)), ...keys.filter((k) => !preferred.includes(k))];

  return ordered
    .filter((k) => k !== 'password' && k !== 'hash')
    .slice(0, 12)
    .map((field) => ({
      field,
      headerName: field,
      flex: 1,
      minWidth: 140,
      valueGetter: (params: any) => {
        const v = params?.row?.[field];
        if (v == null) return '';
        if (typeof v === 'object') return JSON.stringify(v);
        return v;
      },
    }));
}

export type PaginatedDataGridProps = {
  data: any;
  loading?: boolean;
  error?: unknown;
  page: number; // 1-based
  limit: number;
  onPageChange: (page: number, limit: number) => void;
  columns?: GridColDef[];
  preferredColumns?: string[];
  height?: number;
  dataGridProps?: Partial<DataGridProps>;
};

export function PaginatedDataGrid(props: PaginatedDataGridProps) {
  const { data, loading, error, page, limit, onPageChange, columns, preferredColumns, height = 560 } = props;
  const extracted = React.useMemo(() => extractPaged(data, page, limit), [data, page, limit]);

  const rows = React.useMemo(
    () => extracted.rows.map((r, idx) => ({ ...r, __rowId: inferId(r, idx) })),
    [extracted.rows],
  );

  const cols = React.useMemo(() => {
    if (columns?.length) return columns;
    return inferColumns(extracted.rows, preferredColumns);
  }, [columns, extracted.rows, preferredColumns]);

  if (!cols.length) {
    return (
      <Alert severity="info">
        Не удалось определить колонки для таблицы (неизвестная форма ответа). Открой JSON view ниже.
      </Alert>
    );
  }

  const paginationModel: GridPaginationModel = { page: Math.max(0, page - 1), pageSize: limit };
  const pageSizeOptions = React.useMemo(
    () => Array.from(new Set([10, 20, 25, 50, 100, limit])).sort((a, b) => a - b),
    [limit]
  );
  const onRefresh = (props.dataGridProps as any)?.onRefresh as (() => void) | undefined;
  const mergedSlots = React.useMemo(
    () => ({ toolbar: DataGridToolbar, ...((props.dataGridProps as any)?.slots ?? {}) }),
    [props.dataGridProps]
  );
  const mergedSlotProps = React.useMemo(
    () => ({
      toolbar: onRefresh ? { onRefresh } : {},
      ...((props.dataGridProps as any)?.slotProps ?? {}),
    }),
    [props.dataGridProps, onRefresh]
  );

  return (
    <Box sx={{ height, width: '100%' }}>
      <DataGrid
        {...(props.dataGridProps ?? {})}
        rows={rows}
        columns={cols}
        getRowId={(r) => (r as any).__rowId}
        loading={loading}
        rowCount={extracted.total ?? rows.length}
        paginationMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={(m) => onPageChange(m.page + 1, m.pageSize)}
        pageSizeOptions={pageSizeOptions}
        disableRowSelectionOnClick
        slots={mergedSlots as any}
        slotProps={mergedSlotProps as any}
        sx={{ borderRadius: 3, '& .MuiDataGrid-cell': { alignItems: 'center' }, '& .MuiDataGrid-columnHeaders': { borderTopLeftRadius: 12, borderTopRightRadius: 12 } }}
      />
      {error ? <Alert severity="error" sx={{ mt: 1 }}>Ошибка загрузки данных</Alert> : null}
    </Box>
  );
}
