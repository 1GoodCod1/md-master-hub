import React from 'react';
import {
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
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
  Rating,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadReviews } from '@/features/socket/socketSlice';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAdminReviewsQuery, useAdminModerateReviewMutation } from '@/features/admin/adminApi';
import { useReviewsUpdateStatusMutation } from '@/features/reviews/reviewsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusChip } from '@/components/ui/StatusChip';
import RateReviewIcon from '@mui/icons-material/RateReview';
import PendingIcon from '@mui/icons-material/Pending';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ReportIcon from '@mui/icons-material/Report';
import StarIcon from '@mui/icons-material/Star';
import PersonIcon from '@mui/icons-material/Person';
import MessageIcon from '@mui/icons-material/Message';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import { mediaUrl } from '@/utils/media';

const STATUS_OPTIONS = ['PENDING', 'VISIBLE', 'HIDDEN', 'REPORTED'] as const;

// Transition for dialogs
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function ReviewsAdminPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const dispatch = useAppDispatch();
  
  React.useEffect(() => {
    dispatch(clearUnreadReviews());
  }, [dispatch]);
  
  const recent = useAppSelector((s) => s.socket.recent.reviews);
  const isRecent = React.useCallback((id: any) => {
    const key = String(id ?? '');
    const ts = (recent as any)?.[key];
    if (!ts) return false;
    return Date.now() - ts < 2 * 60 * 1000;
  }, [recent]);

  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);
  const [statusFilter, setStatusFilter] = React.useState<string>('');

  const q = useAdminReviewsQuery({ page, limit, ...(statusFilter ? { status: statusFilter } : {}) } as any);
  const [updateStatus, upd] = useReviewsUpdateStatusMutation();
  const [moderate, mod] = useAdminModerateReviewMutation();

  const [selection, setSelection] = React.useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = React.useState<(typeof STATUS_OPTIONS)[number]>('VISIBLE');

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmTitle, setConfirmTitle] = React.useState('');
  const [confirmDesc, setConfirmDesc] = React.useState<string | undefined>(undefined);
  const actionRef = React.useRef<null | (() => Promise<void>)>(null);
  const [confirmLoading, setConfirmLoading] = React.useState(false);
  const [selectedReview, setSelectedReview] = React.useState<any>(null);

  // Calculate statistics - handle different data structures
  const responseData = q.data?.data || q.data;
  const allReviews = responseData?.items || responseData?.reviews || (Array.isArray(responseData) ? responseData : []);
  const totalReviews = allReviews.length;
  const pendingReviews = allReviews.filter((r: any) => r.status === 'PENDING').length;
  const visibleReviews = allReviews.filter((r: any) => r.status === 'VISIBLE').length;
  const hiddenReviews = allReviews.filter((r: any) => r.status === 'HIDDEN').length;
  const reportedReviews = allReviews.filter((r: any) => r.status === 'REPORTED').length;

  const openConfirm = (title: string, description: string | undefined, action: () => Promise<void>) => {
    setConfirmTitle(title);
    setConfirmDesc(description);
    actionRef.current = action;
    setConfirmOpen(true);
  };

  // Export to CSV function
  const exportToCSV = () => {
    const headers = ['ID', 'Client Name', 'Master', 'Rating', 'Status', 'Comment', 'Created At'];
    const rows = allReviews.map((review: any) => [
      review.id,
      review.clientName || '-',
      review.master ? `${review.master.firstName || ''} ${review.master.lastName || ''}`.trim() : '-',
      review.rating || '0',
      review.status,
      review.comment || '-',
      review.createdAt ? new Date(review.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reviews_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Reviews exported to CSV');
  };

  const columns: GridColDef[] = [
    {
      field: 'clientName',
      headerName: 'Client',
      width: 200,
      renderCell: (params: any) => {
        const review = params.row;
        const clientName = review.clientName || '—';
        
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
              {clientName[0]?.toUpperCase() || 'C'}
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
                {clientName}
              </Typography>
              {review.clientPhone && (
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
                  {review.clientPhone}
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
      field: 'rating',
      headerName: 'Rating',
      width: 140,
      cellClassName: 'rating-cell',
      renderCell: (params: any) => {
        const rating = params.row?.rating || 0;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Rating value={rating} readOnly size="small" />
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem', ml: 0.5 }}>
              {rating.toFixed(1)}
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
      renderCell: (params: any) => <StatusChip kind="review" value={String(params.value ?? '')} />,
    },
    {
      field: 'comment',
      headerName: 'Comment',
      flex: 1,
      minWidth: 200,
      renderCell: (params: any) => {
        const comment = params.row?.comment || '—';
        return (
          <Tooltip title={comment} placement="top">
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
              {comment}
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

  async function applyBulkStatusCore() {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Updating ${selection.length} review(s)...`);
    try {
      for (const id of selection) {
        await updateStatus({ id, body: { status: bulkStatus } }).unwrap();
      }
      toast.success('Updated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  }

  async function applyBulkModerateCore() {
    if (!selection.length) return toast.error('Select rows first');
    const t = toast.loading(`Moderating ${selection.length} review(s)...`);
    try {
      for (const id of selection) {
        await moderate({ id } as any).unwrap();
      }
      toast.success('Moderated', { id: t });
      setSelection([]);
      q.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Failed', { id: t });
    }
  }

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Reviews" subtitle="Moderate reviews and control visibility" />
        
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
                  <RateReviewIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {totalReviews}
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
                  <PendingIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {pendingReviews}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Pending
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
                  <VisibilityIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {visibleReviews}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Visible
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
                  ? 'linear-gradient(135deg, rgba(158, 158, 158, 0.15) 0%, rgba(158, 158, 158, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(158, 158, 158, 0.1) 0%, rgba(158, 158, 158, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(158, 158, 158, 0.3)' : 'rgba(158, 158, 158, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(158, 158, 158, 0.3)'
                    : '0 8px 24px rgba(158, 158, 158, 0.2)',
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
                    background: 'linear-gradient(135deg, #9E9E9E 0%, #757575 100%)',
                    boxShadow: '0 4px 12px rgba(158, 158, 158, 0.3)',
                  }}
                >
                  <VisibilityOffIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {hiddenReviews}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Hidden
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
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
                    boxShadow: '0 4px 12px rgba(220, 20, 60, 0.3)',
                  }}
                >
                  <ReportIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {reportedReviews}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Reported
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <SectionCard 
          title="Filters & Actions"
          actions={
            <Tooltip title="Export reviews to CSV">
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={exportToCSV}
                disabled={!allReviews.length}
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
          }
        >
        {/* Status Filter */}
        <Box sx={{ mb: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Filter by status</InputLabel>
              <Select 
                label="Filter by status" 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(String(e.target.value))}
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
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {statusFilter && (
              <Chip
                label={`Filter: ${statusFilter}`}
                onDelete={() => setStatusFilter('')}
                sx={{
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                  color: isDark ? '#6BB6FF' : '#4A90E2',
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        </Box>

        {/* Bulk Actions */}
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
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              disabled={upd.isLoading || selection.length === 0}
              onClick={() =>
                openConfirm(
                  `Apply status to ${selection.length || 0} review(s)?`,
                  `Set selected reviews to: ${bulkStatus}.`,
                  async () => {
                    await applyBulkStatusCore();
                  }
                )
              }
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
            <Button
              variant="outlined"
              disabled={mod.isLoading || selection.length === 0}
              onClick={() =>
                openConfirm(
                  `Moderate ${selection.length || 0} review(s)?`,
                  `This will call the moderation endpoint for selected reviews.`,
                  async () => {
                    await applyBulkModerateCore();
                  }
                )
              }
              sx={{
                borderColor: 'divider',
                color: 'text.primary',
                fontWeight: 600,
                px: 3,
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            >
              Moderate {selection.length || 0} selected
            </Button>
            {selection.length > 0 && (
              <Chip
                label={`${selection.length} review(s) selected`}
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
            items: allReviews,
            meta: responseData?.pagination || responseData?.meta || { 
              total: allReviews.length, 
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
            onRowDoubleClick: (p: any) => setSelectedReview(p.row),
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
                  bgcolor: isDark ? 'rgba(243, 156, 18, 0.15)' : 'rgba(243, 156, 18, 0.1)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(243, 156, 18, 0.2)' : 'rgba(243, 156, 18, 0.15)',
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
              '& .rating-cell, & .status-cell': {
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
        {!q.isLoading && allReviews.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
            }}
          >
            <RateReviewIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                opacity: 0.3,
                mb: 2,
              }}
            />
            <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
              No Reviews Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {statusFilter
                ? 'Try adjusting your filters to see more results'
                : 'No reviews have been created yet'}
            </Typography>
            {statusFilter && (
              <Button
                variant="outlined"
                onClick={() => setStatusFilter('')}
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
          title={confirmTitle}
          description={confirmDesc}
          confirmText="Confirm"
          isLoading={confirmLoading}
          onClose={() => setConfirmOpen(false)}
          onConfirm={async () => {
            const act = actionRef.current;
            if (!act) return;
            setConfirmLoading(true);
            try {
              await act();
              setConfirmOpen(false);
            } finally {
              setConfirmLoading(false);
            }
          }}
        />
      </SectionCard>

      {/* Review Details Dialog */}
      <Dialog 
        open={Boolean(selectedReview)} 
        onClose={() => setSelectedReview(null)} 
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
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Review Details
          </Typography>
          <IconButton
            size="small"
            onClick={() => setSelectedReview(null)}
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
          {selectedReview && (
            <Stack spacing={3}>
              {/* Review Status and Rating */}
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={2}>
                <StatusChip kind="review" value={String(selectedReview.status ?? '')} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Rating value={selectedReview.rating || 0} readOnly size="large" />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {selectedReview.rating?.toFixed(1) || '0.0'}
                  </Typography>
                </Box>
              </Stack>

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
                      {selectedReview.clientName || '—'}
                    </Typography>
                  </Grid>
                  {selectedReview.clientPhone && (
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                        <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                        <Typography variant="caption" color="text.secondary">
                          Phone
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                        {selectedReview.clientPhone}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>

              {/* Master Information */}
              {selectedReview.master && (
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
                      const avatarPath = selectedReview.master.avatarFile?.path;
                      const avatarUrl = avatarPath ? mediaUrl(avatarPath) : selectedReview.master.avatarUrl;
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
                          {!avatarUrl && (selectedReview.master.firstName?.[0]?.toUpperCase() || 'M')}
                        </Avatar>
                      );
                    })()}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                        {`${selectedReview.master.firstName || ''} ${selectedReview.master.lastName || ''}`.trim() || '—'}
                      </Typography>
                      {selectedReview.master.category && (
                        <Typography variant="caption" color="text.secondary">
                          {selectedReview.master.category.name}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Comment */}
              {selectedReview.comment && (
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
                      Comment
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {selectedReview.comment}
                  </Typography>
                </Box>
              )}

              {/* Прикреплённые файлы */}
              {selectedReview.reviewFiles && selectedReview.reviewFiles.length > 0 && (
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
                    <AttachFileIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Attached files
                    </Typography>
                  </Stack>
                  <Grid container spacing={1.5}>
                    {selectedReview.reviewFiles.map((rf: any) => {
                      const f = rf?.file;
                      if (!f?.path) return null;
                      const url = mediaUrl(f.path);
                      const isImage = String(f.mimetype || '').startsWith('image/');
                      return (
                        <Grid item xs={6} sm={4} md={3} key={rf.id || f.id}>
                          <Box
                            component="a"
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              display: 'block',
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              border: '1px solid',
                              borderColor: 'divider',
                              bgcolor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.04)',
                              textDecoration: 'none',
                              color: 'text.primary',
                              '&:hover': {
                                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                                bgcolor: isDark ? 'rgba(255,138,80,0.08)' : 'rgba(74,144,226,0.08)',
                              },
                            }}
                          >
                            {isImage ? (
                              <Box
                                component="img"
                                src={url}
                                alt={f.filename || 'image'}
                                sx={{
                                  width: '100%',
                                  height: 100,
                                  objectFit: 'cover',
                                  display: 'block',
                                }}
                              />
                            ) : (
                              <Stack alignItems="center" justifyContent="center" sx={{ py: 2, px: 1 }}>
                                <AttachFileIcon sx={{ fontSize: 32, color: 'text.secondary', mb: 0.5 }} />
                                <Typography variant="caption" sx={{ fontWeight: 500, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                                  {f.filename || 'File'}
                                </Typography>
                              </Stack>
                            )}
                            {isImage && (f.filename || '') && (
                              <Typography variant="caption" sx={{ display: 'block', px: 1, py: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {f.filename}
                              </Typography>
                            )}
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              )}

              {/* Review Criteria */}
              {selectedReview.reviewCriteria && selectedReview.reviewCriteria.length > 0 && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: isDark ? 'rgba(255, 184, 0, 0.08)' : 'rgba(255, 184, 0, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.2)',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                    Rating Criteria
                  </Typography>
                  <Grid container spacing={2}>
                    {selectedReview.reviewCriteria.map((crit: any) => (
                      <Grid item xs={12} sm={6} key={crit.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">
                            {crit.criteria}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <StarIcon sx={{ fontSize: 16, color: '#FFB800' }} />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {crit.rating}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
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
                      {selectedReview.createdAt 
                        ? new Date(selectedReview.createdAt).toLocaleString('ru-RU', {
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
                {selectedReview.updatedAt && (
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
                        {new Date(selectedReview.updatedAt).toLocaleString('ru-RU', {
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
            onClick={() => setSelectedReview(null)}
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
            variant="contained"
            onClick={async () => {
              try {
                await updateStatus({ 
                  id: selectedReview.id, 
                  body: { status: selectedReview.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE' } 
                }).unwrap();
                toast.success(`Review ${selectedReview.status === 'VISIBLE' ? 'hidden' : 'made visible'}`);
                setSelectedReview(null);
                q.refetch();
              } catch (e: any) {
                toast.error(e?.data?.message ?? e?.message ?? 'Failed');
              }
            }}
            sx={{
              bgcolor: selectedReview?.status === 'VISIBLE' ? '#9E9E9E' : '#27AE60',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: selectedReview?.status === 'VISIBLE' ? '#757575' : '#229954',
              },
            }}
          >
            {selectedReview?.status === 'VISIBLE' ? (
              <>
                <VisibilityOffIcon sx={{ fontSize: 18, mr: 1 }} />
                Hide Review
              </>
            ) : (
              <>
                <VisibilityIcon sx={{ fontSize: 18, mr: 1 }} />
                Show Review
              </>
            )}
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Fade>
  );
}
