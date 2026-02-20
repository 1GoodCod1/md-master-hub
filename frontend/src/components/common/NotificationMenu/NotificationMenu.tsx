import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useNotificationMenu } from './useNotificationMenu';
import { NotificationMenuHeader } from './NotificationMenuHeader';
import { NotificationMenuSettings } from './NotificationMenuSettings';
import { NotificationMenuTabs } from './NotificationMenuTabs';

export function NotificationMenu() {
  const {
    open,
    setOpen,
    tab,
    role,
    notifications,
    settings,
    persistNotifications,
    unread,
    unreadByTab,
    grouped,
    handleClose,
    handleMarkAllRead,
    handleClearAll,
    handleMarkRead,
    handleSetPersist,
    handleSettings,
    setTab,
  } = useNotificationMenu();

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
            <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground px-1 leading-none pointer-events-none">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[390px] max-w-[92vw] p-0 overflow-hidden rounded-2xl border border-border/60 shadow-2xl"
        align="end"
        sideOffset={10}
      >
        <NotificationMenuHeader
          unread={unread}
          totalCount={notifications.length}
          onMarkAllRead={handleMarkAllRead}
          onClearAll={handleClearAll}
        />
        <NotificationMenuSettings
          role={role}
          persistNotifications={persistNotifications}
          settings={settings}
          onSetPersist={handleSetPersist}
          onSettingsChange={handleSettings}
        />
        <NotificationMenuTabs
          tab={tab}
          role={role}
          unread={unread}
          unreadByTab={unreadByTab}
          grouped={grouped}
          onTabChange={setTab}
          onMarkRead={handleMarkRead}
          onClose={handleClose}
        />
      </PopoverContent>
    </Popover>
  );
}
