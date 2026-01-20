const KEY = 'moldmasters.refreshToken';

export function loadPersistedRefreshToken(): string | null {
  try {
    const v = localStorage.getItem(KEY);
    return v && v.trim() ? v : null;
  } catch {
    return null;
  }
}

export function persistRefreshToken(refreshToken: string | null) {
  try {
    if (refreshToken && refreshToken.trim()) localStorage.setItem(KEY, refreshToken);
    else localStorage.removeItem(KEY);
  } catch {
  }
}
