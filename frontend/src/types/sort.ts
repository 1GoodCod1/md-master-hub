export type SortBy = 'all' | 'createdAt' | 'rating' | 'views' | 'leadsCount';
export type SortOrder = 'asc' | 'desc';

export function defaultSortOrder(_sortBy: SortBy): SortOrder {
  return 'desc';
}