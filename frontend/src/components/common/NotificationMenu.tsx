import { useState, useMemo } from 'react';
import {
  Badge,
  Box,
  Divider,
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
  Button,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
} from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearNotifications, markAllRead, markRead, setNotificationSettings } from '@/features/socket/socketSlice';

type TabKey = 'all' | 'leads' | 'reviews';

function routeFor(type: string, role?: string, payload?: { conversationId?: string }) {
  if (type === 'new_chat_message' && payload?.conversationId) {
    return role === 'CLIENT' ? `/client-dashboard/chat/${payload.conversationId}` : `/dashboard/chat/${payload.conversationId}`;
  }
  if (type === 'new_lead' || type === 'lead_status_updated' || type === 'lead_sent') return role === 'ADMIN' ? '/admin/leads' : role === 'CLIENT' ? '/client-dashboard/leads' : '/dashboard/leads';
  if (type === 'new_review') return role === 'ADMIN' ? '/admin/reviews' : '/dashboard/reviews';
  return role === 'ADMIN' ? '/admin' : '/dashboard';
}

function filterByTab(type: string, tab: TabKey) {
  if (tab === 'all') return true;
  if (tab === 'leads') return type === 'new_lead' || type === 'lead_status_updated' || type === 'lead_sent' || type === 'new_chat_message';
  if (tab === 'reviews') return type === 'new_review';
  return true;
}

function tabWithBadge(label: string, count: number) {
  return (
    <Badge color="error" badgeContent={count} invisible={count <= 0} max={99}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 0.5 }}>
        <Typography sx={{ fontWeight: 900, fontSize: 13 }}>{label}</Typography>
      </Box>
    </Badge>
  );
}

export function NotificationMenu() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const unreadLeads = useAppSelector((s) => s.socket.unreadLeads);
  const unreadReviews = useAppSelector((s) => s.socket.unreadReviews);
  const notifications = useAppSelector((s) => s.socket.notifications);
  const settings = useAppSelector((s) => s.socket.notificationSettings);
  const role = useAppSelector((s) => s.auth.role);

  const unread = unreadLeads + unreadReviews;

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [tab, setTab] = useState<TabKey>('all');

  const effectiveTab: TabKey = (role === 'CLIENT' && tab === 'reviews') ? 'all' : tab;

  const filtered = useMemo(() => {
    const base = notifications.filter((n) => filterByTab(n.type, effectiveTab));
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

  const handleOpen = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen} aria-label="notifications">
        <Badge badgeContent={unread} color="error" max={99}>
          <NotificationsNoneOutlinedIcon />
        </Badge>
      </IconButton>

      <Menu anchorEl={anchorEl} open={open} onClose={handleClose} PaperProps={{ sx: { width: 380, maxWidth: '92vw' } }}>
        <Box sx={{ px: 2, py: 1.25 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Box>
              <Typography fontWeight={800} fontSize={15}>
                {t('notifications.title')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {unread > 0 ? `${unread} ${t('notifications.unread')}` : t('notifications.allCaughtUp')}
              </Typography>
            </Box>

            <Stack direction="row" alignItems="center" gap={1}>
              <Button
                size="small"
                startIcon={<DoneAllIcon />}
                onClick={() => dispatch(markAllRead())}
                disabled={notifications.length === 0}
              >
                {t('notifications.markAllRead')}
              </Button>
              <Button
                size="small"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                onClick={() => dispatch(clearNotifications())}
                disabled={notifications.length === 0}
              >
                {t('notifications.clearAll')}
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Auto-pin: only for MASTER (leads) and ADMIN (leads + reported reviews, spam) */}
        {(role === 'ADMIN' || role === 'MASTER') && (
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('notifications.autoPinRules')}
            </Typography>
            <Stack spacing={0.5} sx={{ mt: 0.5 }}>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={settings.autoPinLeadStatusUpdates}
                    onChange={(e) => dispatch(setNotificationSettings({ autoPinLeadStatusUpdates: e.target.checked }))}
                  />
                }
                label={<Typography variant="body2" color="text.secondary">{t('notifications.pinLeadStatusUpdates')}</Typography>}
                sx={{ m: 0 }}
              />
              {role === 'ADMIN' && (
                <>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={settings.autoPinSpamClosedOnly}
                        disabled={!settings.autoPinLeadStatusUpdates}
                        onChange={(e) => dispatch(setNotificationSettings({ autoPinSpamClosedOnly: e.target.checked }))}
                      />
                    }
                    label={<Typography variant="body2" color="text.secondary">{t('notifications.pinOnlySpamClosed')}</Typography>}
                    sx={{ m: 0 }}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={settings.autoPinReportedReviews}
                        onChange={(e) => dispatch(setNotificationSettings({ autoPinReportedReviews: e.target.checked }))}
                      />
                    }
                    label={<Typography variant="body2" color="text.secondary">{t('notifications.pinReportedReviews')}</Typography>}
                    sx={{ m: 0 }}
                  />
                </>
              )}
            </Stack>
          </Box>
        )}
        <Divider />

        <Tabs
          value={role === 'CLIENT' && tab === 'reviews' ? 'all' : tab}
          onChange={(_, v) => setTab(v as TabKey)}
          variant="fullWidth"
          sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 44 }}
        >
          <Tab value="all" label={tabWithBadge(t('notifications.all'), unread)} sx={{ minHeight: 44 }} />
          <Tab value="leads" label={tabWithBadge(t('notifications.leads'), unreadLeads)} sx={{ minHeight: 44 }} />
          {(role === 'ADMIN' || role === 'MASTER') && (
            <Tab value="reviews" label={tabWithBadge(t('notifications.reviews'), unreadReviews)} sx={{ minHeight: 44 }} />
          )}
        </Tabs>

        <Divider />

        {filtered.length === 0 ? (
          <MenuItem disabled>
            <ListItemText primary={t('notifications.noNotifications')} />
          </MenuItem>
        ) : (
          grouped.map((g) => {
            const labelKey = g.label.toLowerCase() as 'pinned' | 'today' | 'yesterday' | 'older';
            const translatedLabel = t(`notifications.${labelKey}`) || g.label;
            return (
            <Box key={g.label}>
              <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
                <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 800 }}>
                  {translatedLabel}
                </Typography>
              </Box>
              {g.items.map((n) => (
            <MenuItem
              key={n.id}
              onClick={() => {
                dispatch(markRead(n.id));
                handleClose();
                navigate(routeFor(n.type, role as string, n.payload));
              }}
              sx={{
                alignItems: 'flex-start',
                whiteSpace: 'normal',
                gap: 1,
                py: 1.25,
                opacity: n.read ? 0.65 : 1,
              }}
            >
              <ListItemText
                primary={
                  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                    <Typography fontWeight={800} fontSize={14}>
                      {n.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </Typography>
                  </Stack>
                }
                secondary={
                  n.message ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {n.message}
                    </Typography>
                  ) : null
                }
              />
            </MenuItem>
              ))}
            </Box>
            );
          })
        )}
      </Menu>
    </>
  );
}
