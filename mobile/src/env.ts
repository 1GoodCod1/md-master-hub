/**
 * API/WS URLs. In dev use your machine IP for device (e.g. 192.168.1.x:4000).
 * For Android emulator: 10.0.2.2:4000; for iOS simulator: localhost works.
 */
const getApiUrl = () => {
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return 'http://localhost:4000';
};

const getWsUrl = () => {
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_WS_URL) {
    return process.env.EXPO_PUBLIC_WS_URL;
  }
  const api = getApiUrl();
  return api.replace(/^http/, 'ws');
};

export const env = {
  apiUrl: getApiUrl(),
  wsUrl: getWsUrl(),
  useHttpOnly: false,
};
