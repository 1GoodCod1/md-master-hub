export function patchInListResponse(draft: any, predicate: (item: any) => boolean, patch: (item: any) => void) {
  if (!draft) return;
  const apply = (arr: any[]) => {
    for (const it of arr) {
      if (predicate(it)) {
        patch(it);
        return true;
      }
    }
    return false;
  };

  if (Array.isArray(draft)) {
    apply(draft);
    return;
  }

  const candidates = ['items', 'data', 'results', 'rows'];
  for (const k of candidates) {
    const v = (draft as any)[k];
    if (Array.isArray(v)) {
      apply(v);
      return;
    }
  }

  // fallback: first array field
  if (typeof draft === 'object') {
    for (const k of Object.keys(draft)) {
      const v = (draft as any)[k];
      if (Array.isArray(v)) {
        apply(v);
        return;
      }
    }
  }
}

export function idMatches(item: any, id: string) {
  const v = item?.id ?? item?._id ?? item?.uuid;
  return v != null && String(v) === String(id);
}
