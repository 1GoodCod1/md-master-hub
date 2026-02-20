import { apiRequest } from '@/api/client';

export type MasterListItem = {
  id: string;
  slug?: string;
  firstName?: string;
  lastName?: string;
  description?: string;
  avatar?: string;
  rating?: number;
  city?: { name?: string };
  category?: { name?: string };
  [key: string]: unknown;
};

export type MastersSearchParams = {
  categoryId?: string;
  cityId?: string;
  search?: string;
  page?: number;
  limit?: number;
};

export type MastersResponse = {
  data?: MasterListItem[];
  total?: number;
  page?: number;
  limit?: number;
};

export async function getMasters(params?: MastersSearchParams): Promise<MastersResponse> {
  const res = await apiRequest<MastersResponse & { data?: MasterListItem[] }>({
    url: '/masters',
    method: 'GET',
    params: params ?? {},
  });
  const body = res.data as MastersResponse & { data?: MasterListItem[] };
  return {
    data: body?.data ?? (Array.isArray(body) ? body : []),
    total: body?.total,
    page: body?.page,
    limit: body?.limit,
  };
}

function isMasterListItem(v: unknown): v is MasterListItem {
  return (
    v != null &&
    typeof v === 'object' &&
    'id' in v &&
    typeof (v as MasterListItem).id === 'string'
  );
}

export async function getMasterById(id: string): Promise<MasterListItem | null> {
  const res = await apiRequest<{ data?: unknown } | unknown>({
    url: `/masters/${id}`,
    method: 'GET',
  });
  const raw = res.data;
  if (raw && typeof raw === 'object' && 'data' in raw) {
    const candidate = (raw as { data?: unknown }).data;
    return isMasterListItem(candidate) ? candidate : null;
  }
  return isMasterListItem(raw) ? raw : null;
}

export type LandingStats = {
  verifiedMastersCount?: number;
  averageRating?: number;
  [key: string]: unknown;
};

export async function getLandingStats(): Promise<LandingStats | null> {
  const res = await apiRequest<{ data?: unknown }>({
    url: '/masters/landing-stats',
    method: 'GET',
  });
  const data = (res.data as { data?: unknown })?.data;
  if (data == null || typeof data !== 'object') return null;
  return data as LandingStats;
}
