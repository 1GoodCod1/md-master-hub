import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Stack,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadLeads } from '@/features/socket/socketSlice';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAdminLeadsQuery } from '@/features/admin/adminApi';
import { useLeadsUpdateStatusMutation } from '@/features/leads/leadsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusChip } from '@/components/ui/StatusChip';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import FiberNewIcon from '@mui/icons-material/FiberNew';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import PhoneIcon from '@mui/icons-material/Phone';
import PersonIcon from '@mui/icons-material/Person';
import MessageIcon from '@mui/icons-material/Message';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import { mediaUrl } from '@/utils/media';

const STATUS_OPTIONS = ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'] as const;

// Transition for dialogs
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function LeadsAdminPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const dispatch = useAppDispatch();
  
  React.useEffect(() => {
    dispatch(clearUnreadLeads());
  }, [dispatch]);
  
  const recent = useAppSelector((s) => s.socket.recent.leads);
  const isRecent = React.useCallback((id: any) => {
    const key = String(id ?? '');
    const ts = (recent as any)?.[key];
    if (!ts) return false;
    return Date.now() - ts < 2 * 60 * 1000;
  }, [recent]);

  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);

  const [status, setStatus] = React.useState<string>('');
  const [dateFrom, setDateFrom] = React.useState<string>('');
  const [dateTo, setDateTo] = React.useState<string>('');

  const q = useAdminLeadsQuery({ page, limit, ...(status ? { status } : {}), ...(dateFrom ? { dateFrom } : {}), ...(dateTo ? { dateTo } : {}) } as any);
  const [updateStatus, upd] = useLeadsUpdateStatusMutation();

  const [selection, setSelection] = React.useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = React.useState<(typeof STATUS_OPTIONS)[number]>('IN_PROGRESS');

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [selectedLead, setSelectedLead] = React.useState<any>(null);

  const responseData = q.data?.data || q.data;
  const allLeads = responseData?.items || responseData?.leads || (Array.isArray(responseData) ? responseData : []);
  const totalLeads = allLeads.length;
  const newLeads = allLeads.filter((l: any) => l.status === 'NEW').length;
  const inProgressLeads = allLeads.filter((l: any) => l.status === 'IN_PROGRESS').length;
  const closedLeads = allLeads.filter((l: any) => l.status === 'CLOSED').length;
  const premiumLeads = allLeads.filter((l: any) => l.isPremium).length;

  const exportToCSV = () => {
    const headers = ['ID', 'Status', 'Client Name', 'Phone', 'Master', 'Message', 'Premium', 'Created At'];
    const rows = allLeads.map((lead: any) => [
      lead.id,
      lead.status,
      lead.clientName || lead.name || '-',
      lead.clientPhone || lead.phone || '-',
      lead.master ? `${lead.master.firstName || ''} ${lead.master.lastName || ''}`.trim() : '-',
      lead.message || '-',
      lead.isPremium ? 'Yes' : 'No',
      lead.createdAt ? new Date(lead.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Leads exported to CSV');
  };

  const columns: GridColDef[] = [
    {
      field: 'clientName',
      headerName: 'Client',
      flex: 1,
      minWidth: 220,
      renderCell: (params: any) => {
        const lead = params.row;
        const name = lead.clientName || lead.name || '—';
        const phone = lead.clientPhone || lead.phone || '';
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 2,
                boxShadow: '0 2px 8px rgba(74, 144, 226, 0.3)',
                flexShrink: 0,
              }}
            >
              {name[0]?.toUpperCase() || 'C'}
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
                {name}
              </Typography>
              {phone && (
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
                  {phone}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'master',
      headerName: 'Master',
      width: 200,
      renderCell: (params: any) => {
        const master = params.row?.master;
        if (!master) return <Typography variant="body2" color="text.secondary">—</Typography>;
        
        const avatarPath = master.avatarFile?.path;
        const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;
        const fullName = `${master.firstName || ''} ${master.lastName || ''}`.trim() || '—';
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              src={avatarUrl}
              sx={{
                width: 40,
                height: 40,
                background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                fontSize: '0.9rem',
                fontWeight: 600,
                borderRadius: 1.5,
                border: avatarUrl ? '1px solid' : 'none',
                borderColor: avatarUrl ? 'divider' : 'transparent',
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!avatarUrl && (master.firstName?.[0]?.toUpperCase() || 'M')}
            </Avatar>
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {fullName}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 140,
      cellClassName: 'status-cell',
      renderCell: (params: any) => {
        const status = params.value;
        const isPremium = params.row?.isPremium;
        return (
          <Stack direction="column" spacing={0.5} alignItems="center">
            <StatusChip kind="lead" value={String(status ?? '')} />
            {isPremium && (
              <Chip
                icon={<StarIcon sx={{ fontSize: 14, color: '#FFB800' }} />}
                label="Premium"
                size="small"
                sx={{
                  bgcolor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.15)',
                  color: '#FFB800',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  height: 20,
                  borderRadius: 1,
                }}
              />
            )}
          </Stack>
        );
      },
    },
    {
      field: 'message',
      headerName: 'Message',
      flex: 1,
      minWidth: 200,
      renderCell: (params: any) => {
        const message = params.row?.message || params.row?.description || '—';
        return (
          <Tooltip title={message} placement="top">
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: '0.85rem',
              }}
            >
              {message}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 180,
      renderCell: (params: any) => {
        const createdAt = params.row?.createdAt;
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
  ];

  // Early returns after all hooks
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  async function applyBulkCore() {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Updating ${selection.length} lead(s)...`);
    try {
      for (const id of selection) {
        await updateStatus({ id, status: bulkStatus } as any).unwrap();
      }
      toast.success('Updated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  }

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Leads" subtitle="Admin moderation and status management" />
        
        {/* Statistics Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Paper
              sx={{
                p: 2.5,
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
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                    boxShadow: '0 4px 12px rgba(74, 144, 226, 0.3)',
                  }}
                >
                  <LeaderboardIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {totalLeads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(46, 204, 113, 0.15) 0%, rgba(46, 204, 113, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(46, 204, 113, 0.1) 0%, rgba(46, 204, 113, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(46, 204, 113, 0.3)' : 'rgba(46, 204, 113, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(46, 204, 113, 0.3)'
                    : '0 8px 24px rgba(46, 204, 113, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #2ECC71 0%, #27AE60 100%)',
                    boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)',
                  }}
                >
                  <FiberNewIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {newLeads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    New
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Paper
              sx={{
                p: 2.5,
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
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #F39C12 0%, #D68910 100%)',
                    boxShadow: '0 4px 12px rgba(243, 156, 18, 0.3)',
                  }}
                >
                  <HourglassEmptyIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {inProgressLeads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    In Progress
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Paper
              sx={{
                p: 2.5,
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
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                    boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {closedLeads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Closed
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(255, 184, 0, 0.15) 0%, rgba(255, 184, 0, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 184, 0, 0.1) 0%, rgba(255, 184, 0, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 184, 0, 0.3)' : 'rgba(255, 184, 0, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(255, 184, 0, 0.3)'
                    : '0 8px 24px rgba(255, 184, 0, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #FFB800 0%, #FFA000 100%)',
                    boxShadow: '0 4px 12px rgba(255, 184, 0, 0.3)',
                  }}
                >
                  <StarIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {premiumLeads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Premium
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <SectionCard
          title="Filters & Search"
          actions={
            <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
              <Tooltip title="Export leads to CSV">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  onClick={exportToCSV}
                  disabled={!allLeads.length}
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
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Status</InputLabel>
                <Select 
                  label="Status" 
                  value={status} 
                  onChange={(e) => setStatus(String(e.target.value))}
                  sx={{
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  {STATUS_OPTIONS.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s.replace('_', ' ')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField 
                size="small" 
                label="Date from (YYYY-MM-DD)" 
                value={dateFrom} 
                onChange={(e) => setDateFrom(e.target.value)}
                type="date"
                InputLabelProps={{ shrink: true }}
                sx={{
                  minWidth: 180,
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
              <TextField 
                size="small" 
                label="Date to (YYYY-MM-DD)" 
                value={dateTo} 
                onChange={(e) => setDateTo(e.target.value)}
                type="date"
                InputLabelProps={{ shrink: true }}
                sx={{
                  minWidth: 180,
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
            </Stack>
          }
        >
        <Box
          sx={{
            p: 2.5,
            mb: 2,
            borderRadius: 2,
            bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
            Bulk Actions
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel>Change status to</InputLabel>
              <Select 
                label="Change status to" 
                value={bulkStatus} 
                onChange={(e) => setBulkStatus(e.target.value as any)}
                sx={{
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s.replace('_', ' ')}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button 
              variant="contained" 
              disabled={upd.isLoading || selection.length === 0} 
              onClick={() => setConfirmOpen(true)}
              sx={{
                bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                color: '#fff',
                fontWeight: 600,
                px: 3,
                boxShadow: isDark
                  ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                  : '0 2px 8px rgba(74, 144, 226, 0.3)',
                '&:hover': {
                  bgcolor: isDark ? '#ff9d6b' : '#357ABD',
                  boxShadow: isDark
                    ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                    : '0 4px 12px rgba(74, 144, 226, 0.4)',
                },
              }}
            >
              Apply to {selection.length || 0} selected
            </Button>
            {selection.length > 0 && (
              <Chip
                label={`${selection.length} lead(s) selected`}
                onDelete={() => setSelection([])}
                sx={{
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                  color: isDark ? '#6BB6FF' : '#4A90E2',
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        </Box>

        <PaginatedDataGrid
          data={{
            items: allLeads,
            meta: responseData?.pagination || responseData?.meta || { 
              total: allLeads.length, 
              page, 
              limit 
            },
          }}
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
            onRowDoubleClick: (p: any) => setSelectedLead(p.row),
            rowHeight: 80,
            disableRowSelectionOnClick: false,
            getRowClassName: (params: any) => {
              const isRecentRow = isRecent(params.row?.id);
              const isEven = params.indexRelativeToCurrentPage % 2 === 0;
              return isRecentRow ? 'mm-recent-row' : (isEven ? 'even-row' : '');
            },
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
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                },
                '&.Mui-selected': {
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.12)' : 'rgba(74, 144, 226, 0.12)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.15)',
                  },
                },
                '&.even-row': {
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
                },
                '&.mm-recent-row': {
                  bgcolor: isDark ? 'rgba(46, 204, 113, 0.15)' : 'rgba(46, 204, 113, 0.1)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(46, 204, 113, 0.2)' : 'rgba(46, 204, 113, 0.15)',
                  },
                },
              },
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                borderBottom: '2px solid',
                borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.3)',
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
              '& .status-cell': {
                justifyContent: 'center',
              },
              '& .MuiDataGrid-virtualScroller': {
                marginTop: '56px !important',
              },
            },
            checkboxSelection: true,
            rowSelectionModel: selection,
            onRowSelectionModelChange: (m: any) => setSelection(m as string[]),
          }}
        />

        {/* Empty State */}
        {!q.isLoading && allLeads.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
            }}
          >
            <LeaderboardIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                opacity: 0.3,
                mb: 2,
              }}
            />
            <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
              No Leads Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {status || dateFrom || dateTo
                ? 'Try adjusting your filters to see more results'
                : 'No leads have been created yet'}
            </Typography>
            {(status || dateFrom || dateTo) && (
              <Button
                variant="outlined"
                onClick={() => {
                  setStatus('');
                  setDateFrom('');
                  setDateTo('');
                }}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                Clear Filters
              </Button>
            )}
          </Box>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title={`Apply status to ${selection.length || 0} lead(s)?`}
          description={`Set selected leads to: ${bulkStatus}. This will update statuses via API.`}
          confirmText="Apply"
          onClose={() => setConfirmOpen(false)}
          onConfirm={async () => {
            setConfirmOpen(false);
            await applyBulkCore();
          }}
        />
      </SectionCard>

      {/* Lead Details Dialog */}
      <Dialog 
        open={Boolean(selectedLead)} 
        onClose={() => setSelectedLead(null)} 
        fullWidth 
        maxWidth="md"
        TransitionComponent={SlideTransition}
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Lead Details
            </Typography>
            {selectedLead?.isPremium && (
              <Chip
                icon={<StarIcon sx={{ fontSize: 16, color: '#fff' }} />}
                label="Premium"
                size="small"
                sx={{
                  bgcolor: '#FFB800',
                  color: '#fff',
                  fontWeight: 600,
                  boxShadow: '0 2px 8px rgba(255, 184, 0, 0.3)',
                }}
              />
            )}
          </Stack>
          <IconButton
            size="small"
            onClick={() => setSelectedLead(null)}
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
          {selectedLead && (
            <Stack spacing={3}>
              {/* Lead Status */}
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <StatusChip kind="lead" value={String(selectedLead.status ?? '')} />
              </Box>

              {/* Client Information */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                  Client Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                      <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                      <Typography variant="caption" color="text.secondary">
                        Name
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                      {selectedLead.clientName || selectedLead.name || '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                      <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                      <Typography variant="caption" color="text.secondary">
                        Phone
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                      {selectedLead.clientPhone || selectedLead.phone || '—'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Master Information */}
              {selectedLead.master && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                    Master Information
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {(() => {
                      const avatarPath = selectedLead.master.avatarFile?.path;
                      const avatarUrl = avatarPath ? mediaUrl(avatarPath) : selectedLead.master.avatarUrl;
                      return (
                        <Avatar
                          src={avatarUrl}
                          sx={{
                            width: 56,
                            height: 56,
                            background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                            fontSize: '1.2rem',
                            fontWeight: 600,
                            borderRadius: 2,
                            border: avatarUrl ? '2px solid' : 'none',
                            borderColor: avatarUrl ? 'divider' : 'transparent',
                            '& img': {
                              objectFit: 'cover',
                            },
                          }}
                        >
                          {!avatarUrl && (selectedLead.master.firstName?.[0]?.toUpperCase() || 'M')}
                        </Avatar>
                      );
                    })()}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                        {`${selectedLead.master.firstName || ''} ${selectedLead.master.lastName || ''}`.trim() || '—'}
                      </Typography>
                      {selectedLead.master.category && (
                        <Typography variant="caption" color="text.secondary">
                          {selectedLead.master.category.name}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Message */}
              {selectedLead.message && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                    <MessageIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Message
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {selectedLead.message}
                  </Typography>
                </Box>
              )}

              {/* Timestamps */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Created
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {selectedLead.createdAt 
                        ? new Date(selectedLead.createdAt).toLocaleString('ru-RU', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </Typography>
                  </Box>
                </Grid>
                {selectedLead.updatedAt && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Updated
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {new Date(selectedLead.updatedAt).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            onClick={() => setSelectedLead(null)}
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
        </DialogActions>
      </Dialog>
      </Box>
    </Fade>
  );
}
