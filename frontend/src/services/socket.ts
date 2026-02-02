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
  const wsBase = (env.wsUrl || '').replace(/\/$/, '');
  const notificationsUrl = wsBase ? `${wsBase}/notifications` : '/notifications';
  socket = io(notificationsUrl, {
    transports: ['websocket', 'polling'],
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

  type MappedType = 'new_lead' | 'new_review' | 'lead_status_updated' | 'lead_sent' | 'new_chat_message';
  const backendTypeMap: Record<string, MappedType> = {
    NEW_LEAD: 'new_lead',
    NEW_REVIEW: 'new_review',
    LEAD_STATUS_UPDATED: 'lead_status_updated',
    LEAD_SENT: 'lead_sent',
    NEW_CHAT_MESSAGE: 'new_chat_message',
  };

  const handleNotification = (p: any) => {
    const rawType = p?.type ?? p?.data?.type;
    const mapped = rawType ? backendTypeMap[String(rawType).toUpperCase()] : undefined;
    if (!mapped) return;
    const payload = p?.data ?? p;
    store.dispatch(pushEvent({ type: mapped, payload }));
    if (mapped === 'new_lead' || mapped === 'lead_status_updated') {
      store.dispatch(api.util.invalidateTags(['Leads', 'Analytics']));
      toast(mapped === 'new_lead' ? 'New lead received' : 'Lead status updated');
    } else if (mapped === 'lead_sent') {
      store.dispatch(api.util.invalidateTags(['Leads']));
    } else if (mapped === 'new_chat_message') {
      store.dispatch(api.util.invalidateTags(['Chat', 'ChatMessages']));
    } else if (mapped === 'new_review') {
      store.dispatch(api.util.invalidateTags(['Reviews', 'Analytics']));
      toast.success('New review received');
    }
  };

  // Backend sends 'notification' to masters, 'admin:notification' to admins
  socket.on('notification', handleNotification);
  socket.on('admin:notification', handleNotification);

  // Legacy event names (if backend ever sends them directly)
  socket.on('new_lead', (payload: any) => {
    store.dispatch(pushEvent({ type: 'new_lead', payload: payload?.data ?? payload }));
    store.dispatch(api.util.invalidateTags(['Leads', 'Analytics']));
    toast.success('New lead received');
  });
  socket.on('new_review', (payload: any) => {
    store.dispatch(pushEvent({ type: 'new_review', payload: payload?.data ?? payload }));
    store.dispatch(api.util.invalidateTags(['Reviews', 'Analytics']));
    toast.success('New review received');
  });
  socket.on('lead_status_updated', (payload: any) => {
    store.dispatch(pushEvent({ type: 'lead_status_updated', payload: payload?.data ?? payload }));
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
