import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { env } from '@/services/env';
import type { Store } from '@reduxjs/toolkit';
import { setConnected, pushEvent } from '@/features/socket/socketSlice';
import { selectAccessToken } from '@/features/auth/selectors';
import { api } from '@/services/api';

let socket: Socket | null = null;

export function getSocket() {
  return socket;
}

export function connectSocket(store: Store) {
  // Если socket уже существует и подключен, возвращаем его
  if (socket?.connected) return socket;

  // Если socket существует, но не подключен - отключаем и очищаем listeners
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  const token = selectAccessToken(store.getState() as any);
  socket = io(env.wsUrl, {
    transports: ['websocket'],
    auth: token ? { token } : undefined,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    store.dispatch(setConnected(true));
  });
  socket.on('disconnect', () => {
    store.dispatch(setConnected(false));
  });

  // Keep UI in sync: store last event + invalidate related RTK Query caches
  socket.on('new_lead', (payload: any) => {
    store.dispatch(pushEvent({ type: 'new_lead', payload }));
    store.dispatch(api.util.invalidateTags(['Leads', 'Analytics']));
    toast.success('New lead received');
  });

  socket.on('new_review', (payload: any) => {
    store.dispatch(pushEvent({ type: 'new_review', payload }));
    store.dispatch(api.util.invalidateTags(['Reviews', 'Analytics']));
    toast.success('New review received');
  });

  socket.on('lead_status_updated', (payload: any) => {
    store.dispatch(pushEvent({ type: 'lead_status_updated', payload }));
    store.dispatch(api.util.invalidateTags(['Leads', 'Analytics']));
    toast('Lead status updated');
  });

  return socket;
}

export function disconnectSocket() {
  if (!socket) return;
  // Удаляем все listeners перед отключением
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}
