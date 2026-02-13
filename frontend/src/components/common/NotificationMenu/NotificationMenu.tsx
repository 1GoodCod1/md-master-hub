import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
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
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[400px] max-w-[92vw] p-0 overflow-hidden"
        align="end"
        sideOffset={8}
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
        <Separator />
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
