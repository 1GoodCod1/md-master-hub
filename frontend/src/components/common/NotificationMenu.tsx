import { useState, useMemo } from 'react';
import { formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  clearNotifications,
  markAllRead,
  markRead,
  setNotificationSettings,
} from '@/features/socket/socketSlice';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type TabKey = 'all' | 'leads' | 'reviews' | 'system' | 'payments';

function routeFor(
  type: string,
  role?: string,
  payload?: { conversationId?: string }
) {
  if (type === 'new_chat_message' && payload?.conversationId) {
    return role === 'CLIENT'
      ? `/client-dashboard/chat/${payload.conversationId}`
      : `/dashboard/chat/${payload.conversationId}`;
  }
  if (
    type === 'new_lead' ||
    type === 'lead_status_updated' ||
    type === 'lead_sent'
  ) {
    return role === 'ADMIN'
      ? '/admin/leads'
      : role === 'CLIENT'
        ? '/client-dashboard/leads'
        : '/dashboard/leads';
  }
  if (type === 'new_review') {
    return role === 'ADMIN' ? '/admin/reviews' : '/dashboard/reviews';
  }
  // Subscription & tariff
  if (type === 'subscription_expiring' || type === 'subscription_expired') {
    return role === 'ADMIN' ? '/admin' : '/dashboard/tariff';
  }
  // Payments
  if (type === 'payment_success' || type === 'payment_failed') {
    return role === 'ADMIN' ? '/admin/payments' : '/dashboard/tariff';
  }
  // Verification
  if (type === 'verification_approved' || type === 'verification_rejected') {
    return '/dashboard/verification';
  }
  // Admin-specific
  if (type === 'admin_new_verification') return '/admin/verifications';
  if (type === 'admin_new_report') return '/admin/reports';
  if (type === 'admin_new_lead') return '/admin/leads';
  if (type === 'admin_new_review') return '/admin/reviews';
  if (type === 'admin_new_payment') return '/admin/payments';
  if (type === 'admin_new_user' || type === 'admin_new_master') return '/admin/users';
  // Bookings
  if (type === 'booking_confirmed' || type === 'booking_cancelled') {
    return role === 'CLIENT' ? '/client-dashboard/bookings' : '/dashboard/bookings';
  }
  return role === 'ADMIN' ? '/admin' : role === 'CLIENT' ? '/client-dashboard' : '/dashboard';
}

function filterByTab(type: string, tab: TabKey) {
  if (tab === 'all') return true;
  if (tab === 'leads')
    return (
      type === 'new_lead' ||
      type === 'lead_status_updated' ||
      type === 'lead_sent' ||
      type === 'new_chat_message' ||
      type === 'admin_new_lead' ||
      type === 'master_responded'
    );
  if (tab === 'reviews')
    return type === 'new_review' || type === 'admin_new_review';
  if (tab === 'payments')
    return (
      type === 'payment_success' ||
      type === 'payment_failed' ||
      type === 'subscription_expiring' ||
      type === 'subscription_expired' ||
      type === 'admin_new_payment'
    );
  if (tab === 'system')
    return (
      type === 'admin_system_alert' ||
      type === 'admin_new_verification' ||
      type === 'admin_new_report' ||
      type === 'admin_new_user' ||
      type === 'admin_new_master' ||
      type === 'verification_approved' ||
      type === 'verification_rejected' ||
      type === 'booking_confirmed' ||
      type === 'booking_cancelled' ||
      type === 'system_maintenance' ||
      type === 'system_update'
    );
  return true;
}

export function NotificationMenu() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const notifications = useAppSelector((s) => s.socket.notifications);
  const settings = useAppSelector((s) => s.socket.notificationSettings);
  const role = useAppSelector((s) => s.auth.role);

  const unread = notifications.filter((n) => !n.read).length;

  const unreadByTab = useMemo(
    () => ({
      leads: notifications.filter((n) => !n.read && filterByTab(n.type, 'leads')).length,
      reviews: notifications.filter((n) => !n.read && filterByTab(n.type, 'reviews')).length,
      payments: notifications.filter((n) => !n.read && filterByTab(n.type, 'payments')).length,
      system: notifications.filter((n) => !n.read && filterByTab(n.type, 'system')).length,
    }),
    [notifications],
  );

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>('all');

  const effectiveTab: TabKey =
    role === 'CLIENT' && tab === 'reviews' ? 'all' : tab;

  const filtered = useMemo(() => {
    const base = notifications.filter((n) =>
      filterByTab(n.type, effectiveTab)
    );
    base.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt - a.createdAt;
    });
    return base.slice(0, 80);
  }, [notifications, effectiveTab]);

  const grouped = useMemo(() => {
    const pinned: typeof filtered = [];
    const today: typeof filtered = [];
    const yesterday: typeof filtered = [];
    const older: typeof filtered = [];

    for (const n of filtered) {
      if (n.pinned) {
        pinned.push(n);
        continue;
      }
      const d = new Date(n.createdAt);
      if (isToday(d)) today.push(n);
      else if (isYesterday(d)) yesterday.push(n);
      else older.push(n);
    }

    const groups: { label: string; items: typeof filtered }[] = [];
    if (pinned.length) groups.push({ label: 'Pinned', items: pinned });
    if (today.length) groups.push({ label: 'Today', items: today });
    if (yesterday.length) groups.push({ label: 'Yesterday', items: yesterday });
    if (older.length) groups.push({ label: 'Older', items: older });
    return groups;
  }, [filtered]);

  const handleClose = () => setOpen(false);

  const tabWithBadge = (label: string, count: number) => (
    <span className="flex items-center gap-1.5 px-1">
      {label}
      {count > 0 && (
        <Badge
          variant="destructive"
          className="min-w-5 px-1 py-0 text-[10px] font-bold"
        >
          {count > 99 ? '99+' : count}
        </Badge>
      )}
    </span>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="notifications"
          className="relative"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[380px] max-w-[92vw] p-0"
        align="end"
        sideOffset={8}
      >
        <div className="px-4 py-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-extrabold">
                {t('notifications.title')}
              </h3>
              <p className="text-xs text-muted-foreground">
                {unread > 0
                  ? `${unread} ${t('notifications.unread')}`
                  : t('notifications.allCaughtUp')}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8"
                onClick={() => dispatch(markAllRead())}
                disabled={notifications.length === 0}
              >
                <CheckCheck className="mr-1 h-4 w-4" />
                {t('notifications.markAllRead')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-destructive hover:text-destructive"
                onClick={() => dispatch(clearNotifications())}
                disabled={notifications.length === 0}
              >
                <Trash2 className="mr-1 h-4 w-4" />
                {t('notifications.clearAll')}
              </Button>
            </div>
          </div>
        </div>

        {(role === 'ADMIN' || role === 'MASTER') && (
          <div className="mt-2 px-4">
            <p className="text-xs text-muted-foreground">
              {t('notifications.autoPinRules')}
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="pin-leads"
                  className="cursor-pointer text-sm text-muted-foreground"
                >
                  {t('notifications.pinLeadStatusUpdates')}
                </Label>
                <Switch
                  id="pin-leads"
                  checked={settings.autoPinLeadStatusUpdates}
                  onCheckedChange={(checked) =>
                    dispatch(
                      setNotificationSettings({
                        autoPinLeadStatusUpdates: checked,
                      })
                    )
                  }
                />
              </div>
              {role === 'ADMIN' && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="pin-spam"
                      className={cn(
                        'cursor-pointer text-sm text-muted-foreground',
                        !settings.autoPinLeadStatusUpdates && 'opacity-50'
                      )}
                    >
                      {t('notifications.pinOnlySpamClosed')}
                    </Label>
                    <Switch
                      id="pin-spam"
                      checked={settings.autoPinSpamClosedOnly}
                      disabled={!settings.autoPinLeadStatusUpdates}
                      onCheckedChange={(checked) =>
                        dispatch(
                          setNotificationSettings({
                            autoPinSpamClosedOnly: checked,
                          })
                        )
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="pin-reviews"
                      className="cursor-pointer text-sm text-muted-foreground"
                    >
                      {t('notifications.pinReportedReviews')}
                    </Label>
                    <Switch
                      id="pin-reviews"
                      checked={settings.autoPinReportedReviews}
                      onCheckedChange={(checked) =>
                        dispatch(
                          setNotificationSettings({
                            autoPinReportedReviews: checked,
                          })
                        )
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <Separator />

        <Tabs
          value={role === 'CLIENT' && tab === 'reviews' ? 'all' : tab}
          onValueChange={(v) => setTab(v as TabKey)}
          className="w-full"
        >
          <TabsList className="h-11 w-full justify-stretch rounded-none border-b bg-transparent p-0">
            <TabsTrigger
              value="all"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
            >
              {tabWithBadge(t('notifications.all'), unread)}
            </TabsTrigger>
            <TabsTrigger
              value="leads"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
            >
              {tabWithBadge(t('notifications.leads'), unreadByTab.leads)}
            </TabsTrigger>
            {(role === 'ADMIN' || role === 'MASTER') && (
              <TabsTrigger
                value="reviews"
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
              >
                {tabWithBadge(t('notifications.reviews'), unreadByTab.reviews)}
              </TabsTrigger>
            )}
            {(role === 'ADMIN' || role === 'MASTER') && (
              <TabsTrigger
                value="payments"
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
              >
                {tabWithBadge(t('notifications.payments'), unreadByTab.payments)}
              </TabsTrigger>
            )}
            {role === 'ADMIN' && (
              <TabsTrigger
                value="system"
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none"
              >
                {tabWithBadge(t('notifications.system'), unreadByTab.system)}
              </TabsTrigger>
            )}
          </TabsList>

          {(['all', 'leads', 'reviews', 'payments', 'system'] as const).map((tabValue) => (
            <TabsContent
              key={tabValue}
              value={tabValue}
              className="mt-0"
            >
              <Separator />
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                  {t('notifications.noNotifications')}
                </div>
              ) : (
                <ScrollArea className="h-[320px]">
                  {grouped.map((g) => {
                    const labelKey = g.label.toLowerCase() as
                      | 'pinned'
                      | 'today'
                      | 'yesterday'
                      | 'older';
                    const translatedLabel =
                      t(`notifications.${labelKey}`) || g.label;
                    return (
                      <div key={g.label}>
                        <div className="px-4 pt-3 pb-1">
                          <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                            {translatedLabel}
                          </p>
                        </div>
                        {g.items.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              dispatch(markRead(n.id));
                              handleClose();
                              navigate(
                                routeFor(n.type, role as string, n.payload)
                              );
                            }}
                            className={cn(
                              'flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-accent',
                              n.read && 'opacity-65'
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-extrabold">
                                {n.title}
                              </span>
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(n.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                            {n.message && (
                              <p className="text-sm text-muted-foreground">
                                {n.message}
                              </p>
                            )}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </ScrollArea>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
