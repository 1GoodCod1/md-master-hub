export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
};

export type Paginated<T> =
  | { items: T[]; meta: PaginationMeta }
  | { data: T[]; meta: PaginationMeta }
  | { items: T[]; page: number; limit: number; total: number }
  | { data: T[]; page: number; limit: number; total: number };

export function pickPagination(input: any): { rows: any[]; total: number; page: number; limit: number } {
  const items = input?.items ?? input?.data ?? input?.rows ?? input?.results ?? input?.users;
  const meta = input?.meta ?? input?.pagination ?? {};
  const page = Number(input?.page ?? meta.page ?? 1) || 1;
  const limit = Number(input?.limit ?? meta.limit ?? 10) || 10;
  const total = Number(input?.total ?? meta.total ?? input?.count ?? (Array.isArray(items) ? items.length : 0)) || 0;
  return { rows: Array.isArray(items) ? items : [], total, page, limit };
}
