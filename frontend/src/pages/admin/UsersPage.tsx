import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  TextField,
  Box,
  Typography,
  Avatar,
  Chip,
  useTheme,
  IconButton,
  Fade,
  Paper,
  Grid,
  Tooltip,
  Slide,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { useUsersToggleVerifyMutation, useUsersToggleBanMutation } from '@/features/users/usersApi';
import { useAdminUsersQuery } from '@/features/admin/adminApi';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BlockIcon from '@mui/icons-material/Block';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import DownloadIcon from '@mui/icons-material/Download';
import { mediaUrl } from '@/utils/media';

// Transition for confirmation dialog
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function UsersPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);

  const [role, setRole] = React.useState<string>('');
  const [verified, setVerified] = React.useState<boolean | null>(null);
  const [banned, setBanned] = React.useState<boolean | null>(null);
  const [qText, setQText] = React.useState<string>('');

  const q = useAdminUsersQuery(
    {
      page,
      limit,
      ...(role ? { role } : {}),
      ...(verified !== null ? { verified: String(verified) } : {}),
      ...(banned !== null ? { banned: String(banned) } : {}),
      ...(qText ? { q: qText } : {}),
    } as any,
    {
      refetchOnMountOrArgChange: true,
    },
  );

  const [verify] = useUsersToggleVerifyMutation();
  const [ban] = useUsersToggleBanMutation();

  const [selected, setSelected] = React.useState<any>(null);
  
  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = React.useState<{
    open: boolean;
    action: 'verify' | 'ban' | null;
    user: any;
  }>({
    open: false,
    action: null,
    user: null,
  });

  const getRoleColor = (role: string) => {
    switch (role?.toUpperCase()) {
      case 'ADMIN': return '#DC143C'; // Красный для админа
      case 'MASTER': return isDark ? '#7B2CBF' : '#6A4C93'; // Темно-фиолетовый для мастера
      case 'CLIENT': return isDark ? '#4A90E2' : '#5DADE2'; // Голубой для клиента
      default: return isDark ? '#9e9e9e' : '#757575';
    }
  };

  const getRoleGradient = (role: string) => {
    switch (role?.toUpperCase()) {
      case 'ADMIN': return 'linear-gradient(135deg, #DC143C 0%, #FF6B6B 100%)';
      case 'MASTER': return isDark 
        ? 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)'
        : 'linear-gradient(135deg, #6A4C93 0%, #8B6FA8 100%)';
      case 'CLIENT': return isDark
        ? 'linear-gradient(135deg, #4A90E2 0%, #6BB6FF 100%)'
        : 'linear-gradient(135deg, #5DADE2 0%, #85C1E9 100%)';
      default: return undefined;
    }
  };

  const formatRole = (role: string) => {
    if (!role) return 'Unknown';
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  // Handle confirmation
  const handleConfirm = async () => {
    const { action, user } = confirmDialog;
    if (!action || !user) return;

    try {
      if (action === 'verify') {
        await verify({ id: user.id } as any).unwrap();
        toast.success(user.isVerified ? 'User unverified successfully' : 'User verified successfully');
      } else if (action === 'ban') {
        await ban({ id: user.id } as any).unwrap();
        toast.success(user.isBanned ? 'User unbanned successfully' : 'User banned successfully');
      }
      await q.refetch();
    } catch (err: any) {
      toast.error(err?.data?.message ?? err?.message ?? 'Action failed');
    } finally {
      setConfirmDialog({ open: false, action: null, user: null });
    }
  };

  const handleCancel = () => {
    setConfirmDialog({ open: false, action: null, user: null });
  };

  const columns: GridColDef[] = [
    { 
      field: 'email', 
      headerName: 'User', 
      flex: 1, 
      minWidth: 250,
      renderCell: (params: any) => {
        const user = params.row;
        // Преобразуем path в URL используя mediaUrl
        // Приоритет: avatarFile пользователя > masterProfile.avatarFile
        const avatarPath = user.avatarFile?.path || user.masterProfile?.avatarFile?.path;
        const avatarUrl = avatarPath ? mediaUrl(avatarPath) : user.avatarUrl;
        const hasAvatar = Boolean(avatarUrl);
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
            <Avatar
              src={hasAvatar ? avatarUrl : undefined}
              sx={{
                width: 56,
                height: 56,
                background: hasAvatar ? 'transparent' : (getRoleGradient(user.role) || getRoleColor(user.role)),
                fontSize: '1.2rem',
                fontWeight: 600,
                borderRadius: 2,
                border: hasAvatar ? '2px solid' : 'none',
                borderColor: hasAvatar ? 'divider' : 'transparent',
                boxShadow: user.role?.toUpperCase() === 'ADMIN' 
                  ? '0 3px 10px rgba(220, 20, 60, 0.4)' 
                  : '0 2px 8px rgba(0, 0, 0, 0.15)',
                flexShrink: 0,
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!hasAvatar && (user.email?.[0]?.toUpperCase() || user.masterProfile?.firstName?.[0]?.toUpperCase() || 'U')}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600, 
                  color: 'text.primary',
                  fontSize: '0.95rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                }}
              >
                {user.masterProfile?.firstName && user.masterProfile?.lastName
                  ? `${user.masterProfile.firstName} ${user.masterProfile.lastName}`
                  : user.email || '—'}
              </Typography>
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{
                  display: 'block',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: '0.75rem',
                  lineHeight: 1.3,
                }}
              >
                {user.email}
              </Typography>
              {user.phone && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '0.75rem',
                    lineHeight: 1.3,
                  }}
                >
                  <PhoneIcon sx={{ fontSize: 12 }} />
                  {user.phone}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    { 
      field: 'role', 
      headerName: 'Role', 
      width: 140,
      cellClassName: 'role-cell', 
      renderCell: (params: any) => {
        const role = params.value;
        const gradient = getRoleGradient(role);
        return (
          <Chip
            label={formatRole(role)}
            size="medium"
            sx={{
              background: gradient || getRoleColor(role),
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderRadius: 2,
              px: 1.5,
              py: 0.5,
              height: 32,
              boxShadow: role?.toUpperCase() === 'ADMIN' 
                ? '0 3px 10px rgba(220, 20, 60, 0.4)' 
                : '0 2px 8px rgba(0, 0, 0, 0.15)',
            }}
          />
        );
      },
    },
    { 
      field: 'isVerified', 
      headerName: 'Status', 
      width: 160,
      cellClassName: 'status-cell', 
      renderCell: (params: any) => {
        const isVerified = Boolean(params.value);
        const isBanned = Boolean(params.row.isBanned);
        
        // Логика статусов:
        // 1. Verified && !Banned → "Active" (зеленый)
        // 2. !Verified && Banned → "Blocked" (красный)
        // 3. !Verified && !Banned → "Pending" (желтый)
        
        if (isVerified && !isBanned) {
          return (
            <Chip
              icon={<CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} />}
              label="Active"
              size="medium"
              sx={{
                bgcolor: isDark ? '#27AE60' : '#2ECC71',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.85rem',
                borderRadius: 2,
                px: 1.5,
                py: 0.5,
                height: 32,
                boxShadow: '0 3px 8px rgba(39, 174, 96, 0.35)',
              }}
            />
          );
        }
        
        if (!isVerified && isBanned) {
          return (
            <Chip
              icon={<BlockIcon sx={{ fontSize: 18, color: '#fff' }} />}
              label="Blocked"
              size="medium"
              sx={{
                bgcolor: isDark ? '#DC143C' : '#E74C3C',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.85rem',
                borderRadius: 2,
                px: 1.5,
                py: 0.5,
                height: 32,
                boxShadow: '0 3px 8px rgba(220, 20, 60, 0.45)',
              }}
            />
          );
        }
        
        // !Verified && !Banned → "Pending"
        return (
          <Chip
            icon={<PendingIcon sx={{ fontSize: 18, color: '#fff' }} />}
            label="Pending"
            size="medium"
            sx={{
              bgcolor: isDark ? '#F39C12' : '#F1C40F',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderRadius: 2,
              px: 1.5,
              py: 0.5,
              height: 32,
              boxShadow: '0 3px 8px rgba(243, 156, 18, 0.35)',
            }}
          />
        );
      },
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 180,
      renderCell: (params: any) => {
        const createdAt = params?.row?.createdAt;
        if (!createdAt) return <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>—</Typography>;
        const date = new Date(createdAt);
        const formatted = date.toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
        const timeFormatted = date.toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
        });
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
            <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.9rem' }}>
              {formatted}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {timeFormatted}
            </Typography>
          </Box>
        );
      },
      sortable: false,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 140,
      sortable: false,
      renderCell: (params: any) => {
        const user = params.row;
        return (
          <Stack direction="row" spacing={1}>
            <Tooltip title={user.isVerified ? 'Unverify user' : 'Verify user'}>
              <IconButton
                size="medium"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDialog({
                    open: true,
                    action: 'verify',
                    user,
                  });
                }}
                sx={{
                  color: user.isVerified ? '#27AE60' : 'text.secondary',
                  bgcolor: user.isVerified 
                    ? (isDark ? 'rgba(39, 174, 96, 0.15)' : 'rgba(39, 174, 96, 0.1)')
                    : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                  border: '1px solid',
                  borderColor: user.isVerified 
                    ? (isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.2)')
                    : 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: user.isVerified
                      ? (isDark ? 'rgba(39, 174, 96, 0.25)' : 'rgba(39, 174, 96, 0.2)')
                      : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
                    transform: 'translateY(-2px)',
                    boxShadow: user.isVerified 
                      ? '0 4px 12px rgba(39, 174, 96, 0.3)' 
                      : '0 4px 12px rgba(0, 0, 0, 0.1)',
                  },
                }}
              >
                <CheckCircleIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title={user.isBanned ? 'Unban user' : 'Ban user'}>
              <IconButton
                size="medium"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDialog({
                    open: true,
                    action: 'ban',
                    user,
                  });
                }}
                sx={{
                  color: user.isBanned ? '#DC143C' : 'text.secondary',
                  bgcolor: user.isBanned
                    ? (isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.1)')
                    : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                  border: '1px solid',
                  borderColor: user.isBanned
                    ? (isDark ? 'rgba(220, 20, 60, 0.3)' : 'rgba(220, 20, 60, 0.2)')
                    : 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: user.isBanned
                      ? (isDark ? 'rgba(220, 20, 60, 0.25)' : 'rgba(220, 20, 60, 0.2)')
                      : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
                    transform: 'translateY(-2px)',
                    boxShadow: user.isBanned
                      ? '0 4px 12px rgba(220, 20, 60, 0.4)'
                      : '0 4px 12px rgba(0, 0, 0, 0.1)',
                  },
                }}
              >
                <BlockIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        );
      },
    },
  ];

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  // Преобразуем данные для PaginatedDataGrid
  const responseData = q.data?.data || q.data;
  const usersData = responseData?.users ? {
    items: responseData.users,
    meta: responseData.pagination || { total: responseData.users.length, page, limit },
  } : responseData;

  // Calculate statistics
  const allUsers = usersData?.items || [];
  const totalUsers = allUsers.length;
  const activeUsers = allUsers.filter((u: any) => u.isVerified && !u.isBanned).length;
  const pendingUsers = allUsers.filter((u: any) => !u.isVerified && !u.isBanned).length;
  const blockedUsers = allUsers.filter((u: any) => u.isBanned).length;

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['ID', 'Email', 'Role', 'Status', 'Created At', 'Last Login'];
    const rows = allUsers.map((user: any) => [
      user.id,
      user.email,
      user.role,
      user.isVerified && !user.isBanned ? 'Active' : user.isBanned ? 'Blocked' : 'Pending',
      new Date(user.createdAt).toLocaleString(),
      user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${cell}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Users exported to CSV');
  };

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Users" subtitle="User management and access control" />
        
        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(74, 144, 226, 0.15) 0%, rgba(74, 144, 226, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(74, 144, 226, 0.1) 0%, rgba(74, 144, 226, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(74, 144, 226, 0.3)'
                    : '0 8px 24px rgba(74, 144, 226, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                    boxShadow: '0 4px 12px rgba(74, 144, 226, 0.3)',
                  }}
                >
                  <PeopleIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {totalUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total Users
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.15) 0%, rgba(39, 174, 96, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(39, 174, 96, 0.1) 0%, rgba(39, 174, 96, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(39, 174, 96, 0.3)'
                    : '0 8px 24px rgba(39, 174, 96, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                    boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
                  }}
                >
                  <VerifiedUserIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {activeUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Active
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(243, 156, 18, 0.15) 0%, rgba(243, 156, 18, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(243, 156, 18, 0.1) 0%, rgba(243, 156, 18, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(243, 156, 18, 0.3)' : 'rgba(243, 156, 18, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(243, 156, 18, 0.3)'
                    : '0 8px 24px rgba(243, 156, 18, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #F39C12 0%, #D68910 100%)',
                    boxShadow: '0 4px 12px rgba(243, 156, 18, 0.3)',
                  }}
                >
                  <PersonAddIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {pendingUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Pending
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(220, 20, 60, 0.15) 0%, rgba(220, 20, 60, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(220, 20, 60, 0.1) 0%, rgba(220, 20, 60, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(220, 20, 60, 0.3)' : 'rgba(220, 20, 60, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(220, 20, 60, 0.3)'
                    : '0 8px 24px rgba(220, 20, 60, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
                    boxShadow: '0 4px 12px rgba(220, 20, 60, 0.3)',
                  }}
                >
                  <PersonOffIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {blockedUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Blocked
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      <SectionCard
        title="Filters"
        actions={
          <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
            <Tooltip title="Export users to CSV">
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={exportToCSV}
                disabled={!allUsers.length}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  fontWeight: 500,
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                Export
              </Button>
            </Tooltip>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SearchIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />
              <TextField 
                size="small" 
                label="Search" 
                value={qText} 
                onChange={(e) => setQText(e.target.value)}
                sx={{
                  minWidth: 200,
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  },
                }}
              />
            </Box>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Role</InputLabel>
              <Select 
                label="Role" 
                value={role} 
                onChange={(e) => setRole(String(e.target.value))}
                sx={{
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                }}
              >
                <MenuItem value="">All Roles</MenuItem>
                <MenuItem value="MASTER">Master</MenuItem>
                <MenuItem value="CLIENT">Client</MenuItem>
                <MenuItem value="ADMIN">Admin</MenuItem>
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={verified === true}
                  onChange={(e) => setVerified(e.target.checked ? true : null)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                />
              }
              label="Verified only"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={banned === true}
                  onChange={(e) => setBanned(e.target.checked ? true : null)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#DC143C',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#DC143C',
                    },
                  }}
                />
              }
              label="Banned only"
            />
          </Stack>
        }
      >
        <PaginatedDataGrid
          data={usersData}
          loading={q.isLoading}
          error={q.error}
          page={page}
          limit={limit}
          onPageChange={(p, l) => {
            setPage(p);
            setLimit(l);
          }}
          columns={columns}
          dataGridProps={{
            onRowDoubleClick: (p: any) => setSelected(p.row),
            rowHeight: 80,
            disableRowSelectionOnClick: true,
            getRowClassName: (params: any) => params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row',
            sx: {
              '& .MuiDataGrid-cell': {
                display: 'flex',
                alignItems: 'center',
                cursor: 'default',
                py: 1.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:hover': {
                  cursor: 'default',
                },
                '&:focus': {
                  outline: 'none',
                },
              },
              '& .MuiDataGrid-row': {
                cursor: 'default',
                minHeight: '80px !important',
                maxHeight: '80px !important',
                '&:hover': {
                  cursor: 'pointer',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                },
                '&.Mui-selected': {
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.12)' : 'rgba(74, 144, 226, 0.12)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.15)',
                  },
                },
                '&.even-row': {
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
                },
              },
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                borderBottom: '2px solid',
                borderColor: isDark ? 'rgba(255, 138, 80, 0.3)' : 'rgba(74, 144, 226, 0.3)',
                minHeight: '56px !important',
                maxHeight: '56px !important',
              },
              '& .MuiDataGrid-columnHeader': {
                '&:focus': {
                  outline: 'none',
                },
                '&:focus-within': {
                  outline: 'none',
                },
              },
              '& .role-cell, & .status-cell, & .created-cell': {
                justifyContent: 'center',
              },
              '& .MuiDataGrid-virtualScroller': {
                marginTop: '56px !important',
              },
            },
          }}
        />
      </SectionCard>

      <Dialog 
        open={Boolean(selected)} 
        onClose={() => setSelected(null)} 
        fullWidth 
        maxWidth="sm"
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            User Details
          </Typography>
          <IconButton
            size="small"
            onClick={() => setSelected(null)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          {selected && (
            <Stack spacing={3}>
              {/* User Avatar and Basic Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                {(() => {
                  // Приоритет: avatarFile пользователя > masterProfile.avatarFile
                  const avatarPath = selected.avatarFile?.path || selected.masterProfile?.avatarFile?.path;
                  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : selected.avatarUrl;
                  return (
                    <Avatar
                      src={avatarUrl}
                      sx={{
                        width: 80,
                        height: 80,
                        background: avatarUrl 
                          ? 'transparent' 
                          : (getRoleGradient(selected.role) || getRoleColor(selected.role)),
                        fontSize: '2rem',
                        fontWeight: 600,
                        borderRadius: 2,
                        border: avatarUrl ? '3px solid' : 'none',
                        borderColor: avatarUrl ? 'divider' : 'transparent',
                        boxShadow: selected.role?.toUpperCase() === 'ADMIN' 
                          ? '0 4px 12px rgba(220, 20, 60, 0.4)' 
                          : '0 2px 8px rgba(0, 0, 0, 0.2)',
                        '& img': {
                          objectFit: 'cover',
                        },
                      }}
                    >
                      {!avatarUrl && 
                        (selected.email?.[0]?.toUpperCase() || selected.masterProfile?.firstName?.[0]?.toUpperCase() || 'U')}
                    </Avatar>
                  );
                })()}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    {selected.masterProfile?.firstName && selected.masterProfile?.lastName
                      ? `${selected.masterProfile.firstName} ${selected.masterProfile.lastName}`
                      : selected.email || '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {selected.email}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Chip
                      label={formatRole(selected.role)}
                      size="small"
                      sx={{
                        background: getRoleGradient(selected.role) || getRoleColor(selected.role),
                        color: '#fff',
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 1,
                        boxShadow: selected.role?.toUpperCase() === 'ADMIN' 
                          ? '0 2px 8px rgba(220, 20, 60, 0.4)' 
                          : '0 2px 4px rgba(0, 0, 0, 0.2)',
                      }}
                    />
                    {selected.isVerified && !selected.isBanned && (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} />}
                        label="Active"
                        size="small"
                        sx={{
                          bgcolor: isDark ? '#27AE60' : '#2ECC71',
                          color: '#fff',
                          fontWeight: 600,
                          borderRadius: 2,
                          px: 1,
                          boxShadow: '0 2px 6px rgba(39, 174, 96, 0.3)',
                        }}
                      />
                    )}
                    {!selected.isVerified && selected.isBanned && (
                      <Chip
                        icon={<BlockIcon sx={{ fontSize: 16, color: '#fff' }} />}
                        label="Blocked"
                        size="small"
                        sx={{
                          bgcolor: isDark ? '#DC143C' : '#E74C3C',
                          color: '#fff',
                          fontWeight: 600,
                          borderRadius: 2,
                          px: 1,
                          boxShadow: '0 2px 6px rgba(220, 20, 60, 0.4)',
                        }}
                      />
                    )}
                    {!selected.isVerified && !selected.isBanned && (
                      <Chip
                        icon={<PendingIcon sx={{ fontSize: 16, color: '#fff' }} />}
                        label="Pending"
                        size="small"
                        sx={{
                          bgcolor: isDark ? '#F39C12' : '#F1C40F',
                          color: '#fff',
                          fontWeight: 600,
                          borderRadius: 2,
                          px: 1,
                          boxShadow: '0 2px 6px rgba(243, 156, 18, 0.3)',
                        }}
                      />
                    )}
                  </Stack>
                </Box>
              </Box>

              {/* Master Info (if applicable) */}
              {selected.role === 'MASTER' && selected.masterProfile && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    background: isDark
                      ? 'linear-gradient(135deg, rgba(123, 44, 191, 0.15) 0%, rgba(123, 44, 191, 0.05) 100%)'
                      : 'linear-gradient(135deg, rgba(106, 76, 147, 0.1) 0%, rgba(106, 76, 147, 0.02) 100%)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(123, 44, 191, 0.3)' : 'rgba(106, 76, 147, 0.2)',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                    Master Profile
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Tariff
                      </Typography>
                      {(() => {
                        const tariff = selected.masterProfile.tariffType || 
                                       selected.masterProfile.tariff || 
                                       'BASIC';
                        const tariffUpper = String(tariff).toUpperCase();
                        return (
                          <Chip
                            label={tariffUpper}
                            size="small"
                            sx={{
                              bgcolor: tariffUpper === 'VIP' 
                                ? '#DC143C' 
                                : tariffUpper === 'PREMIUM'
                                ? '#F39C12'
                                : '#4A90E2',
                              color: '#fff',
                              fontWeight: 600,
                              boxShadow: tariffUpper === 'VIP' 
                                ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                                : tariffUpper === 'PREMIUM'
                                ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                                : 'none',
                            }}
                          />
                        );
                      })()}
                    </Grid>
                    {selected.masterProfile.category && (
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          Category
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {selected.masterProfile.category.name}
                        </Typography>
                      </Grid>
                    )}
                    {selected.masterProfile.city && (
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          City
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {selected.masterProfile.city.name}
                        </Typography>
                      </Grid>
                    )}
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Views
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selected.masterProfile.views || 0}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Rating
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selected.masterProfile.avgRating 
                          ? `⭐ ${selected.masterProfile.avgRating.toFixed(1)}` 
                          : 'No reviews'}
                      </Typography>
                    </Grid>
                    {selected.masterProfile.experienceYears !== undefined && (
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          Experience
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {selected.masterProfile.experienceYears} {selected.masterProfile.experienceYears === 1 ? 'year' : 'years'}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              )}

              {/* Contact Information */}
              <Stack spacing={2}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <EmailIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Email
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                    {selected.email || '—'}
                  </Typography>
                </Box>

                {selected.phone && (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                      <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        Phone
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                      {selected.phone}
                    </Typography>
                  </Box>
                )}

                {selected.createdAt && (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                      Account Created
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(selected.createdAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>
                  </Box>
                )}

                {selected.lastLoginAt && (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                      Last Login
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(selected.lastLoginAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            onClick={() => setSelected(null)}
            variant="outlined"
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: 2,
              px: 2,
              '&:hover': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
              },
            }}
          >
            Close
          </Button>
          <Button
            onClick={() => {
              setConfirmDialog({
                open: true,
                action: 'verify',
                user: selected,
              });
              setSelected(null);
            }}
            sx={{
              bgcolor: isDark ? '#ff8a50' : '#4A90E2',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: isDark ? '#ff9d6b' : '#357ABD',
              },
            }}
          >
            {selected?.isVerified ? 'Unverify' : 'Verify'}
          </Button>
          {selected?.isBanned ? (
            <Button
              onClick={() => {
                setConfirmDialog({
                  open: true,
                  action: 'ban',
                  user: selected,
                });
                setSelected(null);
              }}
              sx={{
                bgcolor: isDark ? '#27AE60' : '#2ECC71',
                color: '#fff',
                fontWeight: 600,
                borderRadius: 2,
                px: 2,
                '&:hover': {
                  bgcolor: isDark ? '#229954' : '#27AE60',
                },
              }}
            >
              Unban
            </Button>
          ) : (
            <Button
              onClick={() => {
                setConfirmDialog({
                  open: true,
                  action: 'ban',
                  user: selected,
                });
                setSelected(null);
              }}
              sx={{
                bgcolor: '#DC143C',
                color: '#fff',
                fontWeight: 600,
                borderRadius: 2,
                px: 2,
                '&:hover': {
                  bgcolor: '#B0122E',
                },
              }}
            >
              Ban
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={handleCancel}
        TransitionComponent={SlideTransition}
        keepMounted
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: 3,
            boxShadow: isDark
              ? '0 8px 32px rgba(0, 0, 0, 0.6)'
              : '0 8px 32px rgba(0, 0, 0, 0.15)',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            pb: 2,
            pt: 3,
            px: 3,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                confirmDialog.action === 'verify'
                  ? confirmDialog.user?.isVerified
                    ? 'linear-gradient(135deg, #F39C12 0%, #D68910 100%)'
                    : 'linear-gradient(135deg, #27AE60 0%, #229954 100%)'
                  : confirmDialog.user?.isBanned
                  ? 'linear-gradient(135deg, #27AE60 0%, #229954 100%)'
                  : 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
              boxShadow:
                confirmDialog.action === 'verify'
                  ? confirmDialog.user?.isVerified
                    ? '0 4px 16px rgba(243, 156, 18, 0.4)'
                    : '0 4px 16px rgba(39, 174, 96, 0.4)'
                  : confirmDialog.user?.isBanned
                  ? '0 4px 16px rgba(39, 174, 96, 0.4)'
                  : '0 4px 16px rgba(220, 20, 60, 0.5)',
            }}
          >
            {confirmDialog.action === 'verify' ? (
              confirmDialog.user?.isVerified ? (
                <PendingIcon sx={{ fontSize: 32, color: '#fff' }} />
              ) : (
                <VerifiedUserIcon sx={{ fontSize: 32, color: '#fff' }} />
              )
            ) : confirmDialog.user?.isBanned ? (
              <CheckCircleIcon sx={{ fontSize: 32, color: '#fff' }} />
            ) : (
              <BlockIcon sx={{ fontSize: 32, color: '#fff' }} />
            )}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
              {confirmDialog.action === 'verify'
                ? confirmDialog.user?.isVerified
                  ? 'Unverify User'
                  : 'Verify User'
                : confirmDialog.user?.isBanned
                ? 'Unban User'
                : 'Ban User'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please confirm your action
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3, pb: 2 }}>
          <Box
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  src={
                    confirmDialog.user?.avatarFile?.path
                      ? mediaUrl(confirmDialog.user.avatarFile.path)
                      : confirmDialog.user?.masterProfile?.avatarFile?.path
                      ? mediaUrl(confirmDialog.user.masterProfile.avatarFile.path)
                      : confirmDialog.user?.avatarUrl
                  }
                  sx={{
                    width: 48,
                    height: 48,
                    background: getRoleGradient(confirmDialog.user?.role) || getRoleColor(confirmDialog.user?.role),
                    fontSize: '1.2rem',
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >
                  {confirmDialog.user?.email?.[0]?.toUpperCase() || 'U'}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {confirmDialog.user?.masterProfile?.firstName && confirmDialog.user?.masterProfile?.lastName
                      ? `${confirmDialog.user.masterProfile.firstName} ${confirmDialog.user.masterProfile.lastName}`
                      : confirmDialog.user?.email || '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {confirmDialog.user?.email}
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  mt: 1,
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor:
                    confirmDialog.action === 'verify'
                      ? confirmDialog.user?.isVerified
                        ? isDark
                          ? 'rgba(243, 156, 18, 0.1)'
                          : 'rgba(243, 156, 18, 0.08)'
                        : isDark
                        ? 'rgba(39, 174, 96, 0.1)'
                        : 'rgba(39, 174, 96, 0.08)'
                      : confirmDialog.user?.isBanned
                      ? isDark
                        ? 'rgba(39, 174, 96, 0.1)'
                        : 'rgba(39, 174, 96, 0.08)'
                      : isDark
                      ? 'rgba(220, 20, 60, 0.1)'
                      : 'rgba(220, 20, 60, 0.08)',
                  border: '1px solid',
                  borderColor:
                    confirmDialog.action === 'verify'
                      ? confirmDialog.user?.isVerified
                        ? 'rgba(243, 156, 18, 0.3)'
                        : 'rgba(39, 174, 96, 0.3)'
                      : confirmDialog.user?.isBanned
                      ? 'rgba(39, 174, 96, 0.3)'
                      : 'rgba(220, 20, 60, 0.3)',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                  {confirmDialog.action === 'verify'
                    ? confirmDialog.user?.isVerified
                      ? '⚠️ This will remove verification status from this user. They will need to be verified again.'
                      : '✅ This will verify the user and grant them full access to the platform.'
                    : confirmDialog.user?.isBanned
                    ? '✅ This will unban the user and restore their access to the platform.'
                    : '⚠️ This will ban the user and prevent them from accessing the platform.'}
                </Typography>
              </Box>
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
          <Button
            onClick={handleCancel}
            variant="outlined"
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              '&:hover': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            variant="contained"
            sx={{
              bgcolor:
                confirmDialog.action === 'verify'
                  ? confirmDialog.user?.isVerified
                    ? '#F39C12'
                    : '#27AE60'
                  : confirmDialog.user?.isBanned
                  ? '#27AE60'
                  : '#DC143C',
              color: '#fff',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              boxShadow:
                confirmDialog.action === 'verify'
                  ? confirmDialog.user?.isVerified
                    ? '0 4px 16px rgba(243, 156, 18, 0.4)'
                    : '0 4px 16px rgba(39, 174, 96, 0.4)'
                  : confirmDialog.user?.isBanned
                  ? '0 4px 16px rgba(39, 174, 96, 0.4)'
                  : '0 4px 16px rgba(220, 20, 60, 0.5)',
              '&:hover': {
                bgcolor:
                  confirmDialog.action === 'verify'
                    ? confirmDialog.user?.isVerified
                      ? '#D68910'
                      : '#229954'
                    : confirmDialog.user?.isBanned
                    ? '#229954'
                    : '#B0122E',
                boxShadow:
                  confirmDialog.action === 'verify'
                    ? confirmDialog.user?.isVerified
                      ? '0 6px 20px rgba(243, 156, 18, 0.5)'
                      : '0 6px 20px rgba(39, 174, 96, 0.5)'
                    : confirmDialog.user?.isBanned
                    ? '0 6px 20px rgba(39, 174, 96, 0.5)'
                    : '0 6px 20px rgba(220, 20, 60, 0.6)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            {confirmDialog.action === 'verify'
              ? confirmDialog.user?.isVerified
                ? 'Yes, Unverify'
                : 'Yes, Verify'
              : confirmDialog.user?.isBanned
              ? 'Yes, Unban'
              : 'Yes, Ban'}
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Fade>
  );
}
