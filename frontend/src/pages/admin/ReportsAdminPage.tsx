import React, { useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Stack,
  Chip,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  InputLabel,
  useTheme,
  IconButton,
  Fade,
  Tooltip,
  Slide,
  Divider,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import { useTranslation } from 'react-i18next';
import { useReportsListQuery, useReportsUpdateStatusMutation } from '@/features/reports/reportsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import toast from 'react-hot-toast';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import PendingIcon from '@mui/icons-material/Pending';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';

// Transition for dialogs
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function ReportsAdminPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [action, setAction] = useState<string>('');
  const [notes, setNotes] = useState('');

  const reports = useReportsListQuery(statusFilter ? { status: statusFilter } : undefined);
  const [updateStatus, updateState] = useReportsUpdateStatusMutation();

  const reportsList = reports.data?.data ?? reports.data ?? [];
  
  // Calculate statistics
  const totalReports = reportsList.length;
  const pendingReports = reportsList.filter((r: any) => r.status === 'PENDING').length;
  const reviewedReports = reportsList.filter((r: any) => r.status === 'REVIEWED').length;
  const resolvedReports = reportsList.filter((r: any) => r.status === 'RESOLVED').length;
  const rejectedReports = reportsList.filter((r: any) => r.status === 'REJECTED').length;

  // Export to CSV function
  const exportToCSV = () => {
    const headers = ['ID', 'Status', 'Reason', 'Client', 'Master', 'Description', 'Created At'];
    const rows = reportsList.map((report: any) => [
      report.id,
      report.status,
      report.reason,
      report.client?.email || '-',
      report.master ? `${report.master.firstName || ''} ${report.master.lastName || ''}`.trim() : '-',
      report.description || '-',
      report.createdAt ? new Date(report.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reports_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Reports exported to CSV');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return '#F39C12';
      case 'REVIEWED': return '#4A90E2';
      case 'RESOLVED': return '#27AE60';
      case 'REJECTED': return '#DC143C';
      default: return '#9E9E9E';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'PENDING': return isDark ? 'rgba(243, 156, 18, 0.15)' : 'rgba(243, 156, 18, 0.1)';
      case 'REVIEWED': return isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)';
      case 'RESOLVED': return isDark ? 'rgba(39, 174, 96, 0.15)' : 'rgba(39, 174, 96, 0.1)';
      case 'REJECTED': return isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.1)';
      default: return isDark ? 'rgba(158, 158, 158, 0.15)' : 'rgba(158, 158, 158, 0.1)';
    }
  };

  const handleOpenDialog = (report: any) => {
    setSelectedReport(report);
    setOpenDialog(true);
    setAction('');
    setNotes('');
  };

  const handleUpdateStatus = async () => {
    if (!selectedReport || !action) return;

    try {
      await updateStatus({
        id: selectedReport.id,
        status: action === 'REJECTED' ? 'REJECTED' : 'RESOLVED',
        action: action !== 'REJECTED' && action !== 'RESOLVED' ? action : undefined,
        notes: notes || undefined,
      }).unwrap();
      toast.success(t('admin.reports.statusUpdated'));
      setOpenDialog(false);
      setSelectedReport(null);
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('admin.reports.updateFailed'));
    }
  };

  if (reports.isLoading) return <CardsSkeleton count={5} />;
  if (reports.isError) return <ErrorState error={reports.error as any} onRetry={reports.refetch} />;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader
          title={t('admin.reports.title')}
          subtitle={t('admin.reports.subtitle')}
        />

        {/* Statistics Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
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
                  <ReportProblemIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {totalReports}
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
                    {pendingReports}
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
                  <VisibilityIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {reviewedReports}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Reviewed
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
                    {resolvedReports}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Resolved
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
                  <CancelIcon sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                    {rejectedReports}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Rejected
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Paper 
          elevation={2} 
          sx={{ 
            p: 3, 
            borderRadius: 2, 
            mb: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap">
            <Stack direction="row" spacing={2} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>{t('admin.reports.filterByStatus')}</InputLabel>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  label={t('admin.reports.filterByStatus')}
                  sx={{
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <MenuItem value="">{t('common.all')}</MenuItem>
                  <MenuItem value="PENDING">{t('admin.reports.status.PENDING')}</MenuItem>
                  <MenuItem value="REVIEWED">{t('admin.reports.status.REVIEWED')}</MenuItem>
                  <MenuItem value="RESOLVED">{t('admin.reports.status.RESOLVED')}</MenuItem>
                  <MenuItem value="REJECTED">{t('admin.reports.status.REJECTED')}</MenuItem>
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
            <Tooltip title="Export reports to CSV">
              <span style={{ display: 'inline-block' }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  onClick={exportToCSV}
                  disabled={!reportsList.length}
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
              </span>
            </Tooltip>
          </Stack>
        </Paper>

      {reportsList.length === 0 ? (
        <Paper 
          elevation={2} 
          sx={{ 
            p: 6, 
            borderRadius: 2, 
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <ReportProblemIcon
            sx={{
              fontSize: 80,
              color: 'text.secondary',
              opacity: 0.3,
              mb: 2,
            }}
          />
          <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
            {t('admin.reports.noReports')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {statusFilter ? 'Try adjusting your filters' : 'No reports have been submitted yet'}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {reportsList.map((report: any) => (
            <Grid item xs={12} key={report.id}>
              <Paper 
                elevation={2} 
                sx={{ 
                  p: 3, 
                  borderRadius: 2,
                  border: '2px solid',
                  borderColor: report.status === 'PENDING' 
                    ? (isDark ? 'rgba(243, 156, 18, 0.5)' : 'rgba(243, 156, 18, 0.4)')
                    : 'divider',
                  bgcolor: getStatusBgColor(report.status),
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: isDark 
                      ? '0 8px 24px rgba(0, 0, 0, 0.4)' 
                      : '0 8px 24px rgba(0, 0, 0, 0.1)',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.6)' : 'rgba(74, 144, 226, 0.6)',
                  },
                }}
                onClick={() => handleOpenDialog(report)}
              >
                <Stack spacing={2.5}>
                  <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap">
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: getStatusColor(report.status),
                          boxShadow: `0 3px 10px ${getStatusColor(report.status)}60`,
                        }}
                      >
                        <ReportProblemIcon sx={{ fontSize: 24, color: '#fff' }} />
                      </Box>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                          {t('admin.reports.report')} #{report.id.slice(0, 8)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(report.createdAt).toLocaleString('ru-RU', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Typography>
                      </Box>
                      <Chip
                        label={t(`admin.reports.status.${report.status}`)}
                        sx={{
                          bgcolor: getStatusColor(report.status),
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          height: 32,
                          boxShadow: `0 2px 8px ${getStatusColor(report.status)}40`,
                        }}
                      />
                    </Stack>
                    {report.status === 'PENDING' && (
                      <Button 
                        variant="contained" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDialog(report);
                        }}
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
                        {t('admin.reports.review')}
                      </Button>
                    )}
                  </Stack>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 1.5,
                          bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                          border: '1px solid',
                          borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                          <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                            {t('admin.reports.client')}
                          </Typography>
                        </Stack>
                        <Stack spacing={0.5}>
                          {report.client?.email && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                              <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary">
                                {report.client.email}
                              </Typography>
                            </Box>
                          )}
                          {report.client?.phone && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                              <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary">
                                {report.client.phone}
                              </Typography>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 1.5,
                          bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                          border: '1px solid',
                          borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                          <WorkIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                            {t('admin.reports.master')}
                          </Typography>
                        </Stack>
                        <Stack spacing={0.5}>
                          <Typography variant="body2" sx={{ fontWeight: 600, ml: 4.5 }}>
                            {report.master?.firstName} {report.master?.lastName}
                          </Typography>
                          {report.master?.user?.email && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4.5 }}>
                              <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary">
                                {report.master.user.email}
                              </Typography>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    </Grid>
                  </Grid>

                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(220, 20, 60, 0.08)' : 'rgba(220, 20, 60, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(220, 20, 60, 0.2)' : 'rgba(220, 20, 60, 0.2)',
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}>
                      {t('admin.reports.reason')}
                    </Typography>
                    <Chip
                      label={report.reason}
                      sx={{
                        bgcolor: isDark ? '#DC143C' : '#E74C3C',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        height: 32,
                        px: 2,
                      }}
                    />
                  </Box>

                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                      <DescriptionIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {t('admin.reports.description')}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                      {report.description}
                    </Typography>
                  </Box>

                  {report.evidence && (
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                        {t('admin.reports.evidence')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {JSON.parse(report.evidence).join(', ')}
                      </Typography>
                    </Box>
                  )}

                  {report.notes && (
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(39, 174, 96, 0.08)' : 'rgba(39, 174, 96, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(39, 174, 96, 0.2)' : 'rgba(39, 174, 96, 0.2)',
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                        {t('admin.reports.adminNotes')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {report.notes}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)} 
        maxWidth="md" 
        fullWidth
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
                bgcolor: selectedReport ? getStatusColor(selectedReport.status) : '#DC143C',
                boxShadow: selectedReport ? `0 3px 10px ${getStatusColor(selectedReport.status)}60` : '0 3px 10px #DC143C60',
              }}
            >
              <ReportProblemIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
              {t('admin.reports.reviewReport')}
            </Typography>
          </Stack>
          <IconButton
            size="small"
            onClick={() => setOpenDialog(false)}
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
          {selectedReport && (
            <Stack spacing={3}>
              {/* Report Summary */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: getStatusBgColor(selectedReport.status),
                  border: '1px solid',
                  borderColor: `${getStatusColor(selectedReport.status)}40`,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                  Report #{selectedReport.id.slice(0, 8)}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={selectedReport.reason}
                    sx={{
                      bgcolor: '#DC143C',
                      color: '#fff',
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    label={t(`admin.reports.status.${selectedReport.status}`)}
                    sx={{
                      bgcolor: getStatusColor(selectedReport.status),
                      color: '#fff',
                      fontWeight: 600,
                    }}
                  />
                </Stack>
              </Box>

              <Divider />

              {/* Action Selection */}
              <FormControl fullWidth>
                <InputLabel>{t('admin.reports.action')}</InputLabel>
                <Select 
                  value={action} 
                  onChange={(e) => setAction(e.target.value)} 
                  label={t('admin.reports.action')}
                  sx={{
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                >
                  <MenuItem value="NO_ACTION">{t('admin.reports.actions.NO_ACTION')}</MenuItem>
                  <MenuItem value="BAN_CLIENT">{t('admin.reports.actions.BAN_CLIENT')}</MenuItem>
                  <MenuItem value="BAN_MASTER">{t('admin.reports.actions.BAN_MASTER')}</MenuItem>
                  <MenuItem value="BAN_IP">{t('admin.reports.actions.BAN_IP')}</MenuItem>
                  <MenuItem value="WARNING_CLIENT">{t('admin.reports.actions.WARNING_CLIENT')}</MenuItem>
                  <MenuItem value="WARNING_MASTER">{t('admin.reports.actions.WARNING_MASTER')}</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={t('admin.reports.notes')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                sx={{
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
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button 
            onClick={() => setOpenDialog(false)}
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
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateStatus}
            disabled={updateState.isLoading || !action}
            sx={{
              bgcolor: action === 'REJECTED' ? '#DC143C' : (isDark ? '#27AE60' : '#2ECC71'),
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 3,
              boxShadow: action === 'REJECTED' 
                ? '0 4px 16px rgba(220, 20, 60, 0.4)'
                : '0 4px 16px rgba(39, 174, 96, 0.4)',
              '&:hover': {
                bgcolor: action === 'REJECTED' ? '#B0122E' : '#229954',
              },
            }}
          >
            {updateState.isLoading ? t('common.loading') : action === 'REJECTED' ? t('admin.reports.reject') : t('admin.reports.resolve')}
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Fade>
  );
}
