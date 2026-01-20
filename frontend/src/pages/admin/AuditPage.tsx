import React, { useState , forwardRef } from 'react';
import {
  Stack,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Box,
  Typography,
  useTheme,
  Fade,
  Paper,
  Grid,
  Chip,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Slide,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { useAuditLogsQuery, useAuditStatsQuery, useAuditStreamQuery } from '@/features/audit/auditApi';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { AutoCharts } from '@/components/common/AutoCharts';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import SecurityIcon from '@mui/icons-material/Security';
import HistoryIcon from '@mui/icons-material/History';
import StreamIcon from '@mui/icons-material/Stream';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';
import DevicesIcon from '@mui/icons-material/Devices';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';

// Transition for dialogs
const SlideTransition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function AuditPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [tab, setTab] = useState(0);
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const stats = useAuditStatsQuery({ timeframe } as any);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const logs = useAuditLogsQuery({ page, limit } as any);

  const [streamLimit, setStreamLimit] = useState(50);
  const stream = useAuditStreamQuery({ limit: streamLimit } as any, { pollingInterval: 5000 });

  // Calculate statistics for logs
  const responseData = logs.data?.data || logs.data;
  const allLogs = responseData?.items || responseData?.logs || (Array.isArray(responseData) ? responseData : []);
  const totalLogs = allLogs.length;

  // Export to CSV function
  const exportToCSV = () => {
    const headers = ['ID', 'Action', 'Entity', 'Entity ID', 'Actor ID', 'IP', 'User Agent', 'Created At'];
    const rows = allLogs.map((log: any) => [
      log.id,
      log.action,
      log.entity,
      log.entityId || '-',
      log.actorId || '-',
      log.ip || '-',
      log.ua || '-',
      log.createdAt ? new Date(log.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Enhanced columns for logs
  const logColumns: GridColDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      width: 180,
      renderCell: (params: any) => {
        const action = params.value || '—';
        return (
          <Chip
            label={action}
            size="small"
            sx={{
              bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              color: isDark ? '#6BB6FF' : '#4A90E2',
              fontWeight: 600,
              fontSize: '0.8rem',
            }}
          />
        );
      },
    },
    {
      field: 'entity',
      headerName: 'Entity',
      width: 140,
      renderCell: (params: any) => {
        const entity = params.value || '—';
        return (
          <Chip
            label={entity}
            size="small"
            sx={{
              bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
              color: isDark ? '#BA68C8' : '#9C27B0',
              fontWeight: 500,
              fontSize: '0.8rem',
            }}
          />
        );
      },
    },
    {
      field: 'actorId',
      headerName: 'Actor',
      flex: 1,
      minWidth: 180,
      renderCell: (params: any) => {
        const actorId = params.value || '—';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography 
              variant="body2" 
              sx={{ 
                fontFamily: 'monospace',
                fontSize: '0.8rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {actorId}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'ip',
      headerName: 'IP Address',
      width: 150,
      renderCell: (params: any) => {
        const ip = params.value || '—';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationOnIcon sx={{ fontSize: 16, color: isDark ? '#ff8a50' : '#4A90E2' }} />
            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
              {ip}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 180,
      renderCell: (params: any) => {
        const createdAt = params.value;
        if (!createdAt) return <Typography variant="body2" color="text.secondary">—</Typography>;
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
            <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.85rem' }}>
              {formatted}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
              {timeFormatted}
            </Typography>
          </Box>
        );
      },
      sortable: false,
    },
  ];

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Audit" subtitle="Security logs, statistics and live stream" />
        
        {/* Statistics Cards - только для Logs Tab */}
        {tab === 1 && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={4}>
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
                    <SecurityIcon sx={{ fontSize: 28, color: '#fff' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                      {totalLogs}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      Total Logs
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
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
                    <HistoryIcon sx={{ fontSize: 28, color: '#fff' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                      {page}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      Current Page
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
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
                    <DevicesIcon sx={{ fontSize: 28, color: '#fff' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                      {limit}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      Per Page
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        )}

        <SectionCard title="Audit" subtitle="Security monitoring and activity tracking">
          <Tabs 
            value={tab} 
            onChange={(_, v) => setTab(v)} 
            sx={{ 
              mb: 3,
              '& .MuiTab-root': {
                fontWeight: 600,
                fontSize: '0.95rem',
                '&.Mui-selected': {
                  color: isDark ? '#ff8a50' : '#4A90E2',
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: isDark ? '#ff8a50' : '#4A90E2',
                height: 3,
              },
            }}
          >
            <Tab label="📊 Stats" icon={<SecurityIcon />} iconPosition="start" />
            <Tab label="📋 Logs" icon={<HistoryIcon />} iconPosition="start" />
            <Tab label="🔴 Live Stream" icon={<StreamIcon />} iconPosition="start" />
          </Tabs>

          {tab === 0 ? (
            <Stack spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <FormControl sx={{ minWidth: 220 }} size="small">
                  <InputLabel>Timeframe</InputLabel>
                  <Select 
                    label="Timeframe" 
                    value={timeframe} 
                    onChange={(e) => setTimeframe(e.target.value as any)}
                    sx={{
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: isDark ? '#ff8a50' : '#4A90E2',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: isDark ? '#ff8a50' : '#4A90E2',
                      },
                    }}
                  >
                    <MenuItem value="day">📅 Last Day</MenuItem>
                    <MenuItem value="week">📊 Last Week</MenuItem>
                    <MenuItem value="month">📈 Last Month</MenuItem>
                  </Select>
                </FormControl>
                <Chip
                  label={`Viewing: ${timeframe === 'day' ? 'Last 24 hours' : timeframe === 'week' ? 'Last 7 days' : 'Last 30 days'}`}
                  sx={{
                    bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    color: isDark ? '#6BB6FF' : '#4A90E2',
                    fontWeight: 600,
                  }}
                />
              </Stack>

              {stats.isLoading ? (
                <LoadingState />
              ) : stats.isError ? (
                <ErrorState error={stats.error} onRetry={stats.refetch} />
              ) : (
                <Stack spacing={3}>
                  <AutoCharts title="Audit Statistics" data={stats.data} />
                </Stack>
              )}
            </Stack>
          ) : null}

          {tab === 1 ? (
            logs.isLoading ? (
              <LoadingState />
            ) : logs.isError ? (
              <ErrorState error={logs.error} onRetry={logs.refetch} />
            ) : (
              <>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Tooltip title="Export audit logs to CSV">
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<DownloadIcon />}
                      onClick={exportToCSV}
                      disabled={!allLogs.length}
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
                </Box>
                <PaginatedDataGrid
                  data={{
                    items: allLogs,
                    meta: responseData?.pagination || responseData?.meta || { 
                      total: allLogs.length, 
                      page, 
                      limit 
                    },
                  }}
                  loading={logs.isLoading}
                  error={logs.error}
                  page={page}
                  limit={limit}
                  onPageChange={(p, l) => {
                    setPage(p);
                    setLimit(l);
                  }}
                  columns={logColumns}
                  dataGridProps={{
                    onRowDoubleClick: (p: any) => setSelectedLog(p.row),
                    rowHeight: 70,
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
                        '&:focus': {
                          outline: 'none',
                        },
                      },
                      '& .MuiDataGrid-row': {
                        cursor: 'default',
                        minHeight: '70px !important',
                        maxHeight: '70px !important',
                        '&:hover': {
                          cursor: 'pointer',
                          bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        },
                        '&.even-row': {
                          bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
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
                      '& .MuiDataGrid-virtualScroller': {
                        marginTop: '56px !important',
                      },
                    },
                  }}
                />
                
                {/* Empty State for Logs */}
                {!logs.isLoading && allLogs.length === 0 && (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 8,
                      px: 3,
                    }}
                  >
                    <SecurityIcon
                      sx={{
                        fontSize: 80,
                        color: 'text.secondary',
                        opacity: 0.3,
                        mb: 2,
                      }}
                    />
                    <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
                      No Audit Logs Yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Audit logs will appear here when users perform actions on the platform
                    </Typography>
                  </Box>
                )}
              </>
            )
          ) : null}

          {tab === 2 ? (
            <Stack spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                  size="small"
                  label="Limit"
                  type="number"
                  value={streamLimit}
                  onChange={(e) => setStreamLimit(Number(e.target.value || 50))}
                  sx={{ 
                    maxWidth: 220,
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
                <Chip
                  label="🔴 Live - Updates every 5 seconds"
                  sx={{
                    bgcolor: isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.1)',
                    color: '#DC143C',
                    fontWeight: 600,
                    animation: 'pulse 2s infinite',
                    '@keyframes pulse': {
                      '0%, 100%': { opacity: 1 },
                      '50%': { opacity: 0.6 },
                    },
                  }}
                />
              </Stack>
              {stream.isLoading ? (
                <LoadingState />
              ) : stream.isError ? (
                <ErrorState error={stream.error} onRetry={stream.refetch} />
              ) : (
                <Box
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                    border: '1px solid',
                    borderColor: 'divider',
                    maxHeight: '600px',
                    overflowY: 'auto',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                    Recent Activity (Last {streamLimit} events)
                  </Typography>
                  {(() => {
                    const streamData = stream.data?.items || stream.data?.logs || (Array.isArray(stream.data) ? stream.data : []);
                    return streamData.length > 0 ? (
                      <Stack spacing={1}>
                        {streamData.slice(0, streamLimit).map((log: any, idx: number) => (
                        <Paper
                          key={log.id || idx}
                          sx={{
                            p: 2,
                            borderRadius: 1.5,
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              bgcolor: isDark ? 'rgba(74, 144, 226, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                              borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.3)',
                            },
                          }}
                        >
                          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                            <Stack direction="row" spacing={1.5} alignItems="center" flex={1}>
                              <Chip
                                label={log.action || 'UNKNOWN'}
                                size="small"
                                sx={{
                                  bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                                  color: isDark ? '#6BB6FF' : '#4A90E2',
                                  fontWeight: 600,
                                  fontSize: '0.75rem',
                                }}
                              />
                              <Chip
                                label={log.entity || 'UNKNOWN'}
                                size="small"
                                sx={{
                                  bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
                                  color: isDark ? '#BA68C8' : '#9C27B0',
                                  fontWeight: 500,
                                  fontSize: '0.75rem',
                                }}
                              />
                              {log.ip && (
                                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                  {log.ip}
                                </Typography>
                              )}
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : '—'}
                            </Typography>
                          </Stack>
                        </Paper>
                      ))}
                    </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                        No recent activity
                      </Typography>
                    );
                  })()}
                </Box>
              )}
            </Stack>
          ) : null}
        </SectionCard>

        {/* Audit Log Details Dialog */}
        <Dialog 
          open={Boolean(selectedLog)} 
          onClose={() => setSelectedLog(null)} 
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
                  background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                  boxShadow: '0 3px 10px rgba(74, 144, 226, 0.4)',
                }}
              >
                <SecurityIcon sx={{ fontSize: 24, color: '#fff' }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Audit Log Details
              </Typography>
            </Stack>
            <IconButton
              size="small"
              onClick={() => setSelectedLog(null)}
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
            {selectedLog && (
              <Stack spacing={3}>
                {/* Action and Entity */}
                <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
                  <Chip
                    label={selectedLog.action || 'UNKNOWN'}
                    sx={{
                      bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                      color: isDark ? '#6BB6FF' : '#4A90E2',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      height: 36,
                      px: 2,
                    }}
                  />
                  <Chip
                    label={selectedLog.entity || 'UNKNOWN'}
                    sx={{
                      bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
                      color: isDark ? '#BA68C8' : '#9C27B0',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      height: 36,
                      px: 2,
                    }}
                  />
                </Stack>

                {/* Actor Information */}
                {selectedLog.actorId && (
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 2,
                      bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                      <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Actor
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', ml: 4.5 }}>
                      {selectedLog.actorId}
                    </Typography>
                  </Box>
                )}

                {/* Entity Details */}
                {selectedLog.entityId && (
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 2,
                      bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                      <DescriptionIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Entity ID
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', ml: 4.5 }}>
                      {selectedLog.entityId}
                    </Typography>
                  </Box>
                )}

                {/* IP and User Agent */}
                <Grid container spacing={2}>
                  {selectedLog.ip && (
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
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                          <LocationOnIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                          <Typography variant="caption" color="text.secondary">
                            IP Address
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace', ml: 3.5 }}>
                          {selectedLog.ip}
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                  {selectedLog.ua && (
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
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                          <DevicesIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                          <Typography variant="caption" color="text.secondary">
                            User Agent
                          </Typography>
                        </Stack>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500, 
                            fontSize: '0.75rem',
                            ml: 3.5,
                            wordBreak: 'break-word',
                          }}
                        >
                          {selectedLog.ua}
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>

                {/* Timestamp */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Created At
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedLog.createdAt 
                      ? new Date(selectedLog.createdAt).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })
                      : '—'}
                  </Typography>
                </Box>
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button
              onClick={() => setSelectedLog(null)}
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
