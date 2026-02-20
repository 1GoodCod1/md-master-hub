import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'moldmasters.refreshToken';

export async function loadPersistedRefreshToken(): Promise<string | null> {
  try {
    const v = await AsyncStorage.getItem(KEY);
    return v && v.trim() ? v : null;
  } catch {
    return null;
  }
}

export async function persistRefreshToken(refreshToken: string | null): Promise<void> {
  try {
    if (refreshToken && refreshToken.trim()) {
      await AsyncStorage.setItem(KEY, refreshToken);
    } else {
      await AsyncStorage.removeItem(KEY);
    }
  } catch {
    // ignore
  }
}
