/**
 * Extracts items array from various API response formats
 * Handles TransformInterceptor and typical wrapper formats like { data: T }
 */
export function extractItems(resp: any): any[] {
  if (!resp) return [];
  // TransformInterceptor и типичная обёртка { data: T }
  if (typeof resp === 'object' && Array.isArray(resp.data)) return resp.data;
  const root = resp?.data ?? resp;
  if (!root) return [];
  if (Array.isArray(root)) return root;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.rows)) return root.rows;
  const nested = root?.data ?? root?.result ?? null;
  if (Array.isArray(nested)) return nested;
  if (Array.isArray(nested?.items)) return nested.items;
  return [];
}
