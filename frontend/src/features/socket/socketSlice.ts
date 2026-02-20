import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { loadNotifications, loadNotificationSettings, saveNotificationSettings } from './persist';

export type SocketEventType =
  | 'new_lead'
  | 'new_review'
  | 'lead_status_updated'
  | 'lead_sent'
  | 'new_chat_message'
  // Subscription & payments
  | 'subscription_expiring'
  | 'subscription_expired'
  | 'payment_success'
  | 'payment_failed'
  // Verification
  | 'verification_approved'
  | 'verification_rejected'
  // Admin
  | 'admin_new_verification'
  | 'admin_new_report'
  | 'admin_new_user'
  | 'admin_new_master'
  | 'admin_system_alert'
  | 'admin_new_lead'
  | 'admin_new_review'
  | 'admin_new_payment'
  // Client
  | 'master_responded'
  | 'master_available'
  | 'booking_confirmed'
  | 'booking_cancelled'
  // System
  | 'system_maintenance'
  | 'system_update';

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
  notificationSettings: {
    autoPinLeadStatusUpdates: boolean;
    autoPinReportedReviews: boolean;
    autoPinSpamClosedOnly: boolean;
    playSound: boolean;
  };
  notifications: NotificationItem[];
  recent: {
    leads: Record<string, number>;
    reviews: Record<string, number>;
  };
};

const MAX_NOTIFICATIONS = 50;
const RECENT_TTL_MS = 2 * 60 * 1000;
const DEDUPE_WINDOW_MS = 60 * 1000;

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

/** Key for deduplication: same type + same entity = one notification within DEDUPE_WINDOW_MS */
function dedupeKey(type: SocketEventType, payload: any): string | null {
  const p = payload ?? {};
  const data = p?.data ?? {};
  if (type.includes('lead') || type === 'lead_sent' || type === 'lead_status_updated') {
    const leadId = data.leadId ?? p.leadId ?? data.id ?? p.id ?? '';
    return `${type}:${leadId}`;
  }
  if (type.includes('review')) return `${type}:${p.reviewId ?? p.id ?? ''}`;
  if (type.includes('payment') || type === 'payment_success' || type === 'payment_failed') {
    return `${type}:${p.paymentId ?? p.id ?? ''}`;
  }
  if (type === 'new_chat_message') {
    return `${type}:${p.conversationId ?? ''}:${p.messageId ?? ''}`;
  }
  if (type.includes('verification')) return `${type}:${p.verificationId ?? p.masterId ?? ''}`;
  if (type.includes('report')) return `${type}:${p.reportId ?? ''}`;
  return null;
}

function stableIdentity(type: SocketEventType, payload: any): string | null {
  const p = payload ?? {};
  const data = p?.data ?? {};

  const eventId = p.notificationId ?? data.notificationId ?? p.eventId ?? data.eventId;
  if (eventId != null) return `${type}:event:${String(eventId)}`;

  const leadId = data.leadId ?? p.leadId ?? data.id ?? p.id;
  if (leadId != null && (type.includes('lead') || type === 'lead_sent' || type === 'lead_status_updated')) {
    const status = String(data.status ?? p.status ?? data.newStatus ?? p.newStatus ?? '');
    return `${type}:lead:${String(leadId)}:${status}`;
  }

  const reviewId = p.reviewId ?? data.reviewId ?? p.id ?? data.id;
  if (reviewId != null && type.includes('review')) return `${type}:review:${String(reviewId)}`;

  const paymentId = p.paymentId ?? data.paymentId ?? p.id ?? data.id;
  if (paymentId != null && type.includes('payment')) return `${type}:payment:${String(paymentId)}`;

  const verificationId = p.verificationId ?? data.verificationId ?? p.masterId ?? data.masterId;
  if (verificationId != null && type.includes('verification')) return `${type}:verification:${String(verificationId)}`;

  const reportId = p.reportId ?? data.reportId;
  if (reportId != null && type.includes('report')) return `${type}:report:${String(reportId)}`;

  const chatConversationId = p.conversationId ?? data.conversationId;
  const chatMessageId = p.messageId ?? data.messageId;
  if (type === 'new_chat_message' && (chatConversationId != null || chatMessageId != null)) {
    return `${type}:chat:${String(chatConversationId ?? '')}:${String(chatMessageId ?? '')}`;
  }

  const title = typeof p.title === 'string' ? p.title.trim() : '';
  const message = typeof p.message === 'string' ? p.message.trim() : '';
  if (title || message) return `${type}:text:${title}|${message}`;

  return null;
}

function makeTitle(type: SocketEventType): string {
  switch (type) {
    case 'new_lead':
      return 'Новая заявка';
    case 'new_review':
      return 'Новый отзыв';
    case 'lead_status_updated':
      return 'Статус заявки обновлён';
    case 'lead_sent':
      return 'Заявка отправлена';
    case 'new_chat_message':
      return 'Новое сообщение';
    case 'subscription_expiring':
      return 'Подписка истекает';
    case 'subscription_expired':
      return 'Подписка истекла';
    case 'payment_success':
      return 'Оплата успешна';
    case 'payment_failed':
      return 'Ошибка оплаты';
    case 'verification_approved':
      return 'Верификация одобрена';
    case 'verification_rejected':
      return 'Верификация отклонена';
    case 'admin_new_verification':
      return 'Запрос на верификацию';
    case 'admin_new_report':
      return 'Новая жалоба';
    case 'admin_new_user':
      return 'Новый пользователь';
    case 'admin_new_master':
      return 'Новый мастер';
    case 'admin_system_alert':
      return 'Системное уведомление';
    case 'admin_new_lead':
      return 'Новая заявка (админ)';
    case 'admin_new_review':
      return 'Новый отзыв (админ)';
    case 'admin_new_payment':
      return 'Новый платёж';
    case 'master_responded':
      return 'Мастер ответил';
    case 'master_available':
      return 'Мастер доступен';
    case 'booking_confirmed':
      return 'Бронирование подтверждено';
    case 'booking_cancelled':
      return 'Бронирование отменено';
    case 'system_maintenance':
      return 'Техобслуживание';
    case 'system_update':
      return 'Системное обновление';
    default:
      return 'Уведомление';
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
  } catch { }
  return false;
}

function makeMessage(type: SocketEventType, payload: any): string | undefined {
  // Use message from backend if present (in-app notification service already sets it)
  if (payload?.message && typeof payload.message === 'string') {
    return payload.message;
  }

  if (type === 'new_lead' || type === 'admin_new_lead') {
    const name = payload?.name ?? payload?.clientName;
    const phone = payload?.phone ?? payload?.clientPhone ?? payload?.contact;
    return [name, phone].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'new_review' || type === 'admin_new_review') {
    const rating = payload?.rating;
    const author = payload?.authorName ?? payload?.name;
    return [author, rating ? `★ ${rating}` : null].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'lead_status_updated') {
    const st = payload?.status ?? payload?.newStatus;
    const id = payload?.id ?? payload?.leadId;
    return [id ? `#${String(id).slice(0, 8)}` : null, st].filter(Boolean).join(' · ') || undefined;
  }
  if (type === 'lead_sent') {
    const masterName = payload?.masterName;
    return masterName ? `Мастеру ${masterName}` : undefined;
  }
  if (type === 'new_chat_message') {
    return payload?.conversationId ? 'Открыть чат' : undefined;
  }
  if (type === 'subscription_expiring') {
    const days = payload?.daysLeft ?? payload?.data?.daysLeft;
    const tariff = payload?.tariffType ?? payload?.data?.tariffType;
    if (days && tariff) return `${tariff} истекает через ${days} дн.`;
    return undefined;
  }
  if (type === 'subscription_expired') {
    return payload?.tariffType ? `Тариф ${payload.tariffType} истёк` : 'Подписка истекла';
  }
  if (type === 'payment_success') {
    return payload?.tariffType ? `Тариф ${payload.tariffType} оплачен` : 'Оплата прошла успешно';
  }
  if (type === 'payment_failed') {
    return payload?.tariffType ? `Ошибка оплаты ${payload.tariffType}` : 'Ошибка оплаты';
  }
  if (type === 'verification_approved') return 'Ваш профиль верифицирован ✅';
  if (type === 'verification_rejected') return payload?.reason ?? 'Верификация отклонена';
  if (type === 'admin_new_verification') return payload?.masterName ?? 'Новый запрос на верификацию';
  if (type === 'admin_new_report') return payload?.reason ?? 'Новая жалоба';
  if (type === 'admin_new_payment') {
    return payload?.amount ? `${payload.amount} MDL` : 'Новый платёж';
  }
  return undefined;
}

function pruneRecent(map: Record<string, number>, t: number) {
  for (const [k, ts] of Object.entries(map)) {
    if (t - ts > RECENT_TTL_MS) delete map[k];
  }
}

const persistedSettings = loadNotificationSettings();
const persistedData = loadNotifications();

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
  notifications: normalizePersistedNotifications(persistedData?.notifications),
  recent: { leads: {}, reviews: {} },
};

const slice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setNotificationSettings(
      state,
      action: PayloadAction<{
        autoPinLeadStatusUpdates?: boolean;
        autoPinReportedReviews?: boolean;
        autoPinSpamClosedOnly?: boolean;
        playSound?: boolean;
      }>,
    ) {
      state.notificationSettings = {
        autoPinLeadStatusUpdates:
          action.payload.autoPinLeadStatusUpdates ?? state.notificationSettings.autoPinLeadStatusUpdates,
        autoPinReportedReviews: action.payload.autoPinReportedReviews ?? state.notificationSettings.autoPinReportedReviews,
        autoPinSpamClosedOnly: action.payload.autoPinSpamClosedOnly ?? state.notificationSettings.autoPinSpamClosedOnly,
        playSound: action.payload.playSound ?? state.notificationSettings.playSound ?? true,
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
      const key = dedupeKey(evt.type, evt.payload);
      const identity = stableIdentity(evt.type, evt.payload);

      if (identity) {
        const alreadyExists = state.notifications.some(
          (n) => stableIdentity(n.type, n.payload) === identity,
        );
        if (alreadyExists) return;
      }

      if (key) {
        const recent = state.notifications.find((n) => {
          const nkey = dedupeKey(n.type, n.payload);
          return nkey === key && t - n.createdAt < DEDUPE_WINDOW_MS;
        });
        if (recent) return;
      }

      const entityId = pickId(evt.payload);

      if (evt.type === 'new_lead' || evt.type === 'lead_sent' || evt.type === 'admin_new_lead') {
        state.unreadLeads += 1;
        if (entityId) state.recent.leads[entityId] = t;
      }
      if (evt.type === 'new_chat_message') {
        if (entityId) state.recent.leads[entityId] = t;
      }
      if (evt.type === 'new_review' || evt.type === 'admin_new_review') {
        state.unreadReviews += 1;
        if (entityId) state.recent.reviews[entityId] = t;
      }
      if (evt.type === 'lead_status_updated') {
        if (entityId) state.recent.leads[entityId] = t;
      }

      pruneRecent(state.recent.leads, t);
      pruneRecent(state.recent.reviews, t);

      const item: NotificationItem = {
        id: makeId(),
        type: evt.type,
        title: makeTitle(evt.type),
        message: makeMessage(evt.type, evt.payload),
        createdAt: t,
        read: false,
        pinned: shouldAutoPin(evt.type, evt.payload, state.notificationSettings),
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
