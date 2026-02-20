import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

type NotificationSettings = {
  autoPinLeadStatusUpdates: boolean;
  autoPinReportedReviews: boolean;
  autoPinSpamClosedOnly: boolean;
  playSound: boolean;
};

type Props = {
  role: string | null;
  persistNotifications: boolean;
  settings: NotificationSettings;
  onSetPersist: (checked: boolean) => void;
  onSettingsChange: (patch: Partial<NotificationSettings>) => void;
};

export function NotificationMenuSettings({
  role,
  persistNotifications,
  settings,
  onSetPersist,
  onSettingsChange,
}: Props) {
  const { t } = useTranslation();
  const isAdminOrMaster = role === 'ADMIN' || role === 'MASTER';

  return (
    <>
      <div className="px-4 py-3 border-b border-border/50">
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
          <Label htmlFor="persist-notif" className="cursor-pointer text-xs text-muted-foreground flex-1 min-w-0">
            {t('notifications.keepAfterRefresh')}
          </Label>
          <Switch
            id="persist-notif"
            checked={persistNotifications}
            onCheckedChange={(checked) => onSetPersist(!!checked)}
          />
        </div>
      </div>

      {isAdminOrMaster && (
        <div className="px-4 py-3 border-b border-border/50">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {t('notifications.autoPinRules')}
          </p>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
              <Label htmlFor="pin-leads" className="cursor-pointer text-xs text-muted-foreground flex-1 min-w-0">
                {t('notifications.pinLeadStatusUpdates')}
              </Label>
              <Switch
                id="pin-leads"
                checked={settings.autoPinLeadStatusUpdates}
                onCheckedChange={(checked) =>
                  onSettingsChange({ autoPinLeadStatusUpdates: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
              <Label htmlFor="play-sound" className="cursor-pointer text-xs text-muted-foreground flex-1 min-w-0">
                {t('notifications.playSound')}
              </Label>
              <Switch
                id="play-sound"
                checked={settings.playSound}
                onCheckedChange={(checked) =>
                  onSettingsChange({ playSound: checked })
                }
              />
            </div>
            {role === 'ADMIN' && (
              <>
                <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
                  <Label
                    htmlFor="pin-spam"
                    className={cn(
                      'cursor-pointer text-xs text-muted-foreground flex-1 min-w-0',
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
                      onSettingsChange({ autoPinSpamClosedOnly: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-3 py-2.5">
                  <Label htmlFor="pin-reviews" className="cursor-pointer text-xs text-muted-foreground flex-1 min-w-0">
                    {t('notifications.pinReportedReviews')}
                  </Label>
                  <Switch
                    id="pin-reviews"
                    checked={settings.autoPinReportedReviews}
                    onCheckedChange={(checked) =>
                      onSettingsChange({ autoPinReportedReviews: checked })
                    }
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
