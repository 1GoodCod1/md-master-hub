const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';

export const mediaUrl = (p?: string | null) => {
  if (!p) return '';
  if (p.startsWith('http://') || p.startsWith('https://')) return p;
  if (p.startsWith('/')) return `${API_BASE}${p}`;
  return `${API_BASE}/${p}`;
};
