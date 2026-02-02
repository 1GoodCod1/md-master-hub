import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearNotificationsStorage, loadNotifications, loadPersistFlag, loadNotificationSettings, saveNotificationSettings, savePersistFlag } from './persist';

export type SocketEventType = 'new_lead' | 'new_review' | 'lead_status_updated' | 'lead_sent' | 'new_chat_message';

export type SocketEvent = { type: SocketEventType; payload: any };

export type NotificationItem = {
  id: string;
  type: SocketEventType;
  title: string;
  message?: string;
  createdAt: number;
  read: boolean;
  pinned: boolean;
  payload: any;
};

type SocketState = {
  connected: boolean;
  lastEvent: SocketEvent | null;
  unreadLeads: number;
  unreadReviews: number;
  persistNotifications: boolean;
  notificationSettings: {
    autoPinLeadStatusUpdates: boolean;
    autoPinReportedReviews: boolean;
    autoPinSpamClosedOnly: boolean;
  };
  notifications: NotificationItem[];
  recent: {
    leads: Record<string, number>;
    reviews: Record<string, number>;
  };
};

const MAX_NOTIFICATIONS = 50;
const RECENT_TTL_MS = 2 * 60 * 1000;

function now() {
  return Date.now();
}

function makeId() {
  return `${now()}_${Math.random().toString(16).slice(2)}`;
}

function pickId(payload: any): string | undefined {
  const v = payload?.id ?? payload?.leadId ?? payload?.reviewId ?? payload?.entityId;
  if (v === undefined || v === null) return undefined;
  return String(v);
}

function makeTitle(type: SocketEventType): string {
  switch (type) {
    case 'new_lead':
      return 'New lead';
    case 'new_review':
      return 'New review';
    case 'lead_status_updated':
      return 'Lead status updated';
    case 'lead_sent':
      return 'Lead sent';
    case 'new_chat_message':
      return 'New message';
    default:
      return 'Notification';
  }
}

function shouldAutoPin(
  type: SocketEventType,
  payload: any,
  settings: { autoPinLeadStatusUpdates: boolean; autoPinReportedReviews: boolean; autoPinSpamClosedOnly: boolean },
): boolean {
  try {
    if (type === 'lead_status_updated') {
      if (!settings.autoPinLeadStatusUpdates) return false;
      const st = String(payload?.status || payload?.newStatus || payload?.lead?.status || '').toUpperCase();
      if (settings.autoPinSpamClosedOnly) {
        return st === 'SPAM' || st === 'CLOSED';
      }
      return true;
    }
    if (type === 'new_review') {
      if (!settings.autoPinReportedReviews) return false;
      const st = String(payload?.status || payload?.review?.status || '').toUpperCase();
      return st === 'REPORTED';
    }
  } catch {}
  return false;
}

function makeMessage(type: SocketEventType, payload: any): string | undefined {
  if (type === 'new_lead') {
    const name = payload?.name ?? payload?.clientName;
    const phone = payload?.phone ?? payload?.clientPhone ?? payload?.contact;
    return [name, phone].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'new_review') {
    const rating = payload?.rating;
    const author = payload?.authorName ?? payload?.name;
    return [author, rating ? `★ ${rating}` : null].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'lead_status_updated') {
    const st = payload?.status ?? payload?.newStatus;
    const id = payload?.id ?? payload?.leadId;
    return [id ? `#${id}` : null, st].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'lead_sent') {
    const masterName = payload?.masterName;
    return masterName ? `Мастеру ${masterName}` : undefined;
  }
  if (type === 'new_chat_message') {
    return payload?.conversationId ? 'Открыть чат' : undefined;
  }
  return undefined;
}

function pruneRecent(map: Record<string, number>, t: number) {
  for (const [k, ts] of Object.entries(map)) {
    if (t - ts > RECENT_TTL_MS) delete map[k];
  }
}

const persistedFlag = loadPersistFlag();
const persistedSettings = loadNotificationSettings();
const persistedData = persistedFlag ? loadNotifications() : null;

function normalizePersistedNotifications(list: any[] | undefined): NotificationItem[] {
  const arr = Array.isArray(list) ? list : [];
  return arr
    .filter(Boolean)
    .map((n: any) => ({
      id: String(n.id ?? makeId()),
      type: n.type as SocketEventType,
      title: String(n.title ?? makeTitle(n.type)),
      message: n.message ? String(n.message) : undefined,
      createdAt: typeof n.createdAt === 'number' ? n.createdAt : now(),
      read: Boolean(n.read),
      pinned: Boolean(n.pinned),
      payload: n.payload,
    }));
}

const initialState: SocketState = {
  connected: false,
  lastEvent: null,
  unreadLeads: persistedData?.unreadLeads ?? 0,
  unreadReviews: persistedData?.unreadReviews ?? 0,
  notificationSettings: persistedSettings,
  persistNotifications: persistedFlag,
  notifications: normalizePersistedNotifications(persistedData?.notifications),
  recent: { leads: {}, reviews: {} },
};

const slice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setPersistNotifications(state, action: PayloadAction<boolean>) {
      state.persistNotifications = action.payload;
      savePersistFlag(action.payload);
      if (!action.payload) {
        clearNotificationsStorage();
      }
    },

    setNotificationSettings(
      state,
      action: PayloadAction<{ autoPinLeadStatusUpdates?: boolean; autoPinReportedReviews?: boolean; autoPinSpamClosedOnly?: boolean }>,
    ) {
      state.notificationSettings = {
        autoPinLeadStatusUpdates:
          action.payload.autoPinLeadStatusUpdates ?? state.notificationSettings.autoPinLeadStatusUpdates,
        autoPinReportedReviews: action.payload.autoPinReportedReviews ?? state.notificationSettings.autoPinReportedReviews,
        autoPinSpamClosedOnly: action.payload.autoPinSpamClosedOnly ?? state.notificationSettings.autoPinSpamClosedOnly,
      };
      saveNotificationSettings(state.notificationSettings);
    },

    setConnected(state, action: PayloadAction<boolean>) {
      state.connected = action.payload;
    },

    pushEvent(state, action: PayloadAction<SocketEvent>) {
      const evt = action.payload;
      state.lastEvent = evt;

      const t = now();

      const entityId = pickId(evt.payload);

      if (evt.type === 'new_lead' || evt.type === 'lead_sent') {
        state.unreadLeads += 1;
        if (entityId) state.recent.leads[entityId] = t;
      }
      if (evt.type === 'new_chat_message') {
        if (entityId) state.recent.leads[entityId] = t;
      }
      if (evt.type === 'new_review') {
        state.unreadReviews += 1;
        if (entityId) state.recent.reviews[entityId] = t;
      }
      if (evt.type === 'lead_status_updated') {
        if (entityId) state.recent.leads[entityId] = t;
      }

      pruneRecent(state.recent.leads, t);
      pruneRecent(state.recent.reviews, t);

      // notifications feed
      const item: NotificationItem = {
        id: makeId(),
        type: evt.type,
        title: makeTitle(evt.type),
        message: makeMessage(evt.type, evt.payload),
        createdAt: t,
        read: false,
        pinned: shouldAutoPin(evt.type, evt.payload, persistedSettings),
        payload: evt.payload,
      };
      state.notifications.unshift(item);
      if (state.notifications.length > MAX_NOTIFICATIONS) state.notifications.length = MAX_NOTIFICATIONS;
    },

    markAllRead(state) {
      for (const n of state.notifications) n.read = true;
      state.unreadLeads = 0;
      state.unreadReviews = 0;
    },

    markRead(state, action: PayloadAction<string>) {
      const id = action.payload;
      const n = state.notifications.find((x) => x.id === id);
      if (n) n.read = true;
    },



togglePin(state, action: PayloadAction<string>) {
  const id = action.payload;
  const n = state.notifications.find((x) => x.id === id);
  if (n) n.pinned = !n.pinned;
},

    clearNotifications(state) {
      state.notifications = [];
      state.unreadLeads = 0;
      state.unreadReviews = 0;
    },

    clearLastEvent(state) {
      state.lastEvent = null;
    },

    clearUnreadLeads(state) {
      state.unreadLeads = 0;
    },

    clearUnreadReviews(state) {
      state.unreadReviews = 0;
    },
  },
});

export const {
  setPersistNotifications,
  setNotificationSettings,
  setConnected,
  pushEvent,
  markAllRead,
  markRead,
  togglePin,
  clearNotifications,
  clearLastEvent,
  clearUnreadLeads,
  clearUnreadReviews,
} = slice.actions;

export default slice.reducer;

export const RECENT_TTL = RECENT_TTL_MS;
