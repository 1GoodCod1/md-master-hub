import React from 'react';
import {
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
  Button,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useAdminPaymentsQuery } from '@/features/admin/adminApi';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusChip } from '@/components/ui/StatusChip';
import PaymentIcon from '@mui/icons-material/Payment';
import PendingIcon from '@mui/icons-material/Pending';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import { mediaUrl } from '@/utils/media';

// Transition for dialogs
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function PaymentsAdminPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);
  const [status, setStatus] = React.useState<string>('');
  const [selectedPayment, setSelectedPayment] = React.useState<any>(null);

  const q = useAdminPaymentsQuery({ page, limit, status: status || undefined } as any);

  // Calculate statistics - handle different data structures
  const responseData = q.data?.data || q.data;
  const allPayments = responseData?.items || responseData?.payments || (Array.isArray(responseData) ? responseData : []);
  const totalPayments = allPayments.length;
  const paidPayments = allPayments.filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED').length;
  const pendingPayments = allPayments.filter((p: any) => p.status === 'PENDING').length;
  const failedPayments = allPayments.filter((p: any) => p.status === 'FAILED').length;
  //const cancelledPayments = allPayments.filter((p: any) => p.status === 'CANCELLED').length;
  const totalRevenue = allPayments
    .filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED')
    .reduce((sum: number, p: any) => sum + (parseFloat(p.amount) || 0), 0);

  // Export to CSV function
  const exportToCSV = () => {
    const headers = ['ID', 'Status', 'Master', 'Tariff', 'Amount', 'Currency', 'Created At'];
    const rows = allPayments.map((payment: any) => [
      payment.id,
      payment.status,
      payment.master ? `${payment.master.firstName || ''} ${payment.master.lastName || ''}`.trim() : '-',
      payment.tariffType || payment.plan || payment.type || '-',
      payment.amount || '0',
      payment.currency || 'MDL',
      payment.createdAt ? new Date(payment.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${cell}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payments_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const columns: GridColDef[] = [
    {
      field: 'master',
      headerName: 'Master',
      flex: 1,
      minWidth: 220,
      renderCell: (params: any) => {
        const master = params.row?.master;
        if (!master) return <Typography variant="body2" color="text.secondary">—</Typography>;
        
        const avatarPath = master.avatarFile?.path;
        const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;
        const fullName = `${master.firstName || ''} ${master.lastName || ''}`.trim() || '—';
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
            <Avatar
              src={avatarUrl}
              sx={{
                width: 48,
                height: 48,
                background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 2,
                border: avatarUrl ? '2px solid' : 'none',
                borderColor: avatarUrl ? 'divider' : 'transparent',
                boxShadow: '0 2px 8px rgba(123, 44, 191, 0.3)',
                flexShrink: 0,
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!avatarUrl && (master.firstName?.[0]?.toUpperCase() || 'M')}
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
                {fullName}
              </Typography>
              {master.user?.email && (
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
                  {master.user.email}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'tariffType',
      headerName: 'Tariff',
      width: 120,
      renderCell: (params: any) => {
        const tariff = params.row?.tariffType || params.row?.plan || params.row?.type || 'BASIC';
        const tariffUpper = String(tariff).toUpperCase();
        
        return (
          <Chip
            label={tariffUpper}
            size="medium"
            sx={{
              bgcolor: tariffUpper === 'VIP' 
                ? '#DC143C' 
                : tariffUpper === 'PREMIUM'
                ? '#F39C12'
                : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
              color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderRadius: 2,
              height: 32,
              boxShadow: tariffUpper === 'VIP' 
                ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                : tariffUpper === 'PREMIUM'
                ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                : 'none',
            }}
          />
        );
      },
    },
    {
      field: 'amount',
      headerName: 'Amount',
      width: 140,
      cellClassName: 'amount-cell',
      renderCell: (params: any) => {
        const amount = params.row?.amount ?? 0;
        const currency = params.row?.currency || 'MDL';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AttachMoneyIcon sx={{ fontSize: 18, color: isDark ? '#27AE60' : '#2ECC71' }} />
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.95rem' }}>
              {amount}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
              {currency}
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
      renderCell: (params: any) => <StatusChip kind="payment" value={String(params.value ?? '')} />,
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

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Payments" subtitle="Payments overview and statuses" />
        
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
                  <PaymentIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {totalPayments}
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
                    {paidPayments}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Paid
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
                    {pendingPayments}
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
                  <ErrorIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {failedPayments}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Failed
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
                  ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.2) 0%, rgba(39, 174, 96, 0.1) 100%)'
                  : 'linear-gradient(135deg, rgba(39, 174, 96, 0.15) 0%, rgba(39, 174, 96, 0.05) 100%)',
                border: '2px solid',
                borderColor: isDark ? 'rgba(39, 174, 96, 0.5)' : 'rgba(39, 174, 96, 0.4)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(39, 174, 96, 0.4)'
                    : '0 8px 24px rgba(39, 174, 96, 0.3)',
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
                    boxShadow: '0 4px 12px rgba(39, 174, 96, 0.4)',
                  }}
                >
                  <AttachMoneyIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {totalRevenue.toFixed(0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total Revenue MDL
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      <SectionCard
        title="Filters & Search"
        actions={
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Tooltip title="Export payments to CSV">
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={exportToCSV}
                disabled={!allPayments.length}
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
            <FormControl size="small" sx={{ minWidth: 200 }}>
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
                <MenuItem value="PENDING">PENDING</MenuItem>
                <MenuItem value="PAID">PAID</MenuItem>
                <MenuItem value="COMPLETED">COMPLETED</MenuItem>
                <MenuItem value="FAILED">FAILED</MenuItem>
                <MenuItem value="CANCELLED">CANCELLED</MenuItem>
              </Select>
            </FormControl>
            {status && (
              <Chip
                label={`Filter: ${status}`}
                onDelete={() => setStatus('')}
                sx={{
                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                  color: isDark ? '#6BB6FF' : '#4A90E2',
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        }
      >
        <PaginatedDataGrid
          data={{
            items: allPayments,
            meta: responseData?.pagination || responseData?.meta || { 
              total: allPayments.length, 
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
            onRowDoubleClick: (p: any) => setSelectedPayment(p.row),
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
                  bgcolor: isDark ? 'rgba(39, 174, 96, 0.08)' : 'rgba(39, 174, 96, 0.08)',
                },
                '&.Mui-selected': {
                  bgcolor: isDark ? 'rgba(39, 174, 96, 0.12)' : 'rgba(39, 174, 96, 0.12)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(39, 174, 96, 0.15)' : 'rgba(39, 174, 96, 0.15)',
                  },
                },
                '&.even-row': {
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
                },
              },
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                borderBottom: '2px solid',
                borderColor: isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.3)',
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
              '& .amount-cell, & .status-cell': {
                justifyContent: 'center',
              },
              '& .MuiDataGrid-virtualScroller': {
                marginTop: '56px !important',
              },
            },
          }}
        />

        {/* Empty State */}
        {!q.isLoading && allPayments.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
            }}
          >
            <PaymentIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                opacity: 0.3,
                mb: 2,
              }}
            />
            <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
              No Payments Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {status
                ? 'Try adjusting your filters to see more results'
                : 'No payments have been processed yet'}
            </Typography>
            {status && (
              <Button
                variant="outlined"
                onClick={() => setStatus('')}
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
      </SectionCard>

      {/* Payment Details Dialog */}
      <Dialog 
        open={Boolean(selectedPayment)} 
        onClose={() => setSelectedPayment(null)} 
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
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                boxShadow: '0 3px 10px rgba(39, 174, 96, 0.4)',
              }}
            >
              <PaymentIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Payment Details
            </Typography>
          </Stack>
          <IconButton
            size="small"
            onClick={() => setSelectedPayment(null)}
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
          {selectedPayment && (
            <Stack spacing={3}>
              {/* Payment Status and Amount */}
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={2} flexWrap="wrap">
                <StatusChip kind="payment" value={String(selectedPayment.status ?? '')} />
                <Chip
                  icon={<AttachMoneyIcon sx={{ fontSize: 18 }} />}
                  label={`${selectedPayment.amount || 0} ${selectedPayment.currency || 'MDL'}`}
                  sx={{
                    bgcolor: isDark ? '#27AE60' : '#2ECC71',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '1rem',
                    height: 40,
                    px: 2,
                    boxShadow: '0 3px 10px rgba(39, 174, 96, 0.3)',
                  }}
                />
                {(() => {
                  const tariff = selectedPayment.tariffType || selectedPayment.plan || selectedPayment.type || 'BASIC';
                  const tariffUpper = String(tariff).toUpperCase();
                  return (
                    <Chip
                      icon={<WorkspacePremiumIcon sx={{ fontSize: 18 }} />}
                      label={tariffUpper}
                      sx={{
                        bgcolor: tariffUpper === 'VIP' 
                          ? '#DC143C' 
                          : tariffUpper === 'PREMIUM'
                          ? '#F39C12'
                          : '#4A90E2',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        height: 36,
                        px: 2,
                        boxShadow: tariffUpper === 'VIP' 
                          ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                          : tariffUpper === 'PREMIUM'
                          ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                          : '0 2px 8px rgba(74, 144, 226, 0.3)',
                      }}
                    />
                  );
                })()}
              </Stack>

              {/* Master Information */}
              {selectedPayment.master && (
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
                      const avatarPath = selectedPayment.master.avatarFile?.path;
                      const avatarUrl = avatarPath ? mediaUrl(avatarPath) : selectedPayment.master.avatarUrl;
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
                          {!avatarUrl && (selectedPayment.master.firstName?.[0]?.toUpperCase() || 'M')}
                        </Avatar>
                      );
                    })()}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                        {`${selectedPayment.master.firstName || ''} ${selectedPayment.master.lastName || ''}`.trim() || '—'}
                      </Typography>
                      {selectedPayment.master.user?.email && (
                        <Typography variant="caption" color="text.secondary">
                          {selectedPayment.master.user.email}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Payment Details */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                  Payment Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Payment ID
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                      {selectedPayment.id.slice(0, 20)}...
                    </Typography>
                  </Grid>
                  {selectedPayment.stripeSessionId && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Stripe Session ID
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {selectedPayment.stripeSessionId.slice(0, 30)}...
                      </Typography>
                    </Grid>
                  )}
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Amount
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#27AE60' : '#2ECC71', fontSize: '1.1rem' }}>
                      {selectedPayment.amount || 0} {selectedPayment.currency || 'MDL'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Type
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {selectedPayment.type || 'SUBSCRIPTION'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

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
                      {selectedPayment.createdAt 
                        ? new Date(selectedPayment.createdAt).toLocaleString('ru-RU', {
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
                {selectedPayment.updatedAt && (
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
                        {new Date(selectedPayment.updatedAt).toLocaleString('ru-RU', {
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
            onClick={() => setSelectedPayment(null)}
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
