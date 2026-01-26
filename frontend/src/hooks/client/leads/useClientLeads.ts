import { useState, useMemo } from 'react';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { extractItems } from '@/utils/extractItems';

const STATUS_OPTIONS = ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'] as const;
export type Status = (typeof STATUS_OPTIONS)[number];
export type FilterStatus = Status | 'ALL';
export { STATUS_OPTIONS };

export function useClientLeads() {
  const [status, setStatus] = useState<FilterStatus>('ALL');

  const params = useMemo(() => {
    if (status === 'ALL') return undefined;
    return { status };
  }, [status]);

  const { data, isLoading, isError, error, refetch } = useLeadsMyListQuery(params);
  const items = extractItems(data);

  return {
    items,
    status,
    setStatus,
    isLoading,
    isError,
    error,
    refetch,
  };
}
