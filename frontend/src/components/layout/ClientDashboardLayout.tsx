import { useState } from 'react';
import {
  Badge,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import SecurityIcon from '@mui/icons-material/Security';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import PersonIcon from '@mui/icons-material/Person';
import ChatIcon from '@mui/icons-material/Chat';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBreadcrumbs } from '@/components/common/AppBreadcrumbs';
import { VerificationRequiredBanner } from '@/components/common/VerificationRequiredBanner';
import { useAppSelector } from '@/app/hooks';
import { selectRole, selectIsVerified } from '@/features/auth/selectors';
import { useGetUnreadCountQuery } from '@/features/chat/chatApi';

const drawerWidth = 268;

type NavItem = {
  key: string;
  label: string;
  to: string;
  icon: JSX.Element;
};

const getItems = (t: any): NavItem[] => [
  { key: 'overview', label: t('clientDashboard.overview'), to: '/client-dashboard', icon: <DashboardOutlinedIcon /> },
  { key: 'bookings', label: t('clientDashboard.bookings'), to: '/client-dashboard/bookings', icon: <CalendarTodayIcon /> },
  { key: 'leads', label: t('clientDashboard.myLeads'), to: '/client-dashboard/leads', icon: <MailOutlineOutlinedIcon /> },
  { key: 'chat', label: t('clientDashboard.chat', 'Чаты'), to: '/client-dashboard/chat', icon: <ChatIcon /> },
  { key: 'favorites', label: t('clientDashboard.favorites'), to: '/client-dashboard/favorites', icon: <FavoriteIcon /> },
  { key: 'reports', label: t('clientDashboard.reports'), to: '/client-dashboard/reports', icon: <ReportProblemIcon /> },
  { key: 'profile', label: t('clientDashboard.profile'), to: '/client-dashboard/profile', icon: <PersonIcon /> },
  { key: 'security', label: t('dashboard.security'), to: '/client-dashboard/security', icon: <SecurityIcon /> },
];

export function ClientDashboardLayout() {
  const { t } = useTranslation();
  const loc = useLocation();
  const nav = useNavigate();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = getItems(t);
  const role = useAppSelector(selectRole);
  const isVerified = useAppSelector(selectIsVerified);
  const { data: chatUnreadData } = useGetUnreadCountQuery(undefined, { pollingInterval: 30000 });
  const unreadChats = chatUnreadData?.count || 0;

  const badgeFor = (key: string) => {
    if (key === 'chat') return unreadChats;
    return 0;
  };

  const content = (
    <Box sx={{ p: 2 }}>
      <Typography variant="overline" sx={{ opacity: 0.7, letterSpacing: 1 }}>
        CLIENT
      </Typography>
      <List sx={{ mt: 1 }}>
        {items.map((it) => {
          const selected = loc.pathname === it.to;
          const badge = badgeFor(it.key);
          return (
            <ListItemButton
              key={it.to}
              selected={selected}
              onClick={() => {
                nav(it.to);
                setMobileOpen(false);
              }}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <Badge
                  color="primary"
                  badgeContent={badge}
                  invisible={!badge}
                  overlap="circular"
                  sx={{ '& .MuiBadge-badge': { fontWeight: 800 } }}
                >
                  {it.icon}
                </Badge>
              </ListItemIcon>
              <ListItemText primary={it.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%', minHeight: 0 }}>
      {isMdUp ? (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {content}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
        >
          {content}
        </Drawer>
      )}

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {!isMdUp && (
          <Box sx={{ py: 1, px: 1, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <IconButton onClick={() => setMobileOpen(true)} size="medium" aria-label={t('nav.settings')} sx={{ minWidth: 44, minHeight: 44 }}>
              <MenuOutlinedIcon />
            </IconButton>
          </Box>
        )}
        <Box sx={{ flex: 1, overflow: 'auto', px: { xs: 2, md: 0 } }}>
          <AppBreadcrumbs />
          {role === 'CLIENT' && (
            <VerificationRequiredBanner role="CLIENT" isVerified={isVerified} />
          )}
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
