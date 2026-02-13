const KEY_FLAG = 'mm_notif_persist';
const KEY_DATA = 'mm_notifications_v1';
const KEY_SETTINGS = 'mm_notif_settings_v1';

export type PersistedNotifications = {
  unreadLeads: number;
  unreadReviews: number;
  notifications: any[];
};

export type PersistedNotificationSettings = {
  autoPinLeadStatusUpdates: boolean;
  autoPinReportedReviews: boolean;
  autoPinSpamClosedOnly: boolean;
  playSound: boolean;
};

const DEFAULT_SETTINGS: PersistedNotificationSettings = {
  autoPinLeadStatusUpdates: true,
  autoPinReportedReviews: true,
  autoPinSpamClosedOnly: false,
  playSound: true,
};

export function loadPersistFlag(): boolean {
  try {
    const v = localStorage.getItem(KEY_FLAG);
    return v !== '0';
  } catch {
    return true;
  }
}

export function savePersistFlag(v: boolean) {
  try {
    localStorage.setItem(KEY_FLAG, v ? '1' : '0');
  } catch {

  }
}

export function loadNotifications(): PersistedNotifications | null {
  try {
    const raw = localStorage.getItem(KEY_DATA);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed as PersistedNotifications;
  } catch {
    return null;
  }
}

export function saveNotifications(data: PersistedNotifications) {
  try {
    localStorage.setItem(KEY_DATA, JSON.stringify(data));
  } catch {

  }
}

export function clearNotificationsStorage() {
  try {
    localStorage.removeItem(KEY_DATA);
  } catch {

  }
}

export function loadNotificationSettings(): PersistedNotificationSettings {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedNotificationSettings>;
    return {
      autoPinLeadStatusUpdates: parsed.autoPinLeadStatusUpdates ?? DEFAULT_SETTINGS.autoPinLeadStatusUpdates,
      autoPinReportedReviews: parsed.autoPinReportedReviews ?? DEFAULT_SETTINGS.autoPinReportedReviews,
      autoPinSpamClosedOnly: parsed.autoPinSpamClosedOnly ?? DEFAULT_SETTINGS.autoPinSpamClosedOnly,
      playSound: parsed.playSound ?? DEFAULT_SETTINGS.playSound,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveNotificationSettings(s: PersistedNotificationSettings) {
  try {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(s));
  } catch {

  }
}
