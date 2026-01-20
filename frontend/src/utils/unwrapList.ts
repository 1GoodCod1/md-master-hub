export function unwrapList<T = any>(payload: any): T[] {
    if (Array.isArray(payload)) return payload;
  
    const candidates = [
      payload?.data,
      payload?.items,
      payload?.rows,
      payload?.results,
      payload?.list,
      payload?.data?.items,
      payload?.data?.rows,
      payload?.data?.results,
      payload?.data?.list,
    ];
  
    for (const c of candidates) {
      if (Array.isArray(c)) return c;
    }
  
    return [];
  }
  