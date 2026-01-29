import { useTranslation } from 'react-i18next';
import {
  Tabs,
  Tab,
  Box,
  useTheme,
  Fade,
  Tooltip,
  Button,
} from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAdminAudit } from '@/hooks/admin/audit/useAdminAudit';
import StatisticsCards from '@/components/admin/audit/StatisticsCards';
import AuditLogDetailsDialog from '@/components/admin/audit/AuditLogDetailsDialog';
import AuditEmptyState from '@/components/admin/audit/AuditEmptyState';
import StatsTab from '@/components/admin/audit/StatsTab';
import StreamTab from '@/components/admin/audit/StreamTab';
import ActionCell from '@/components/admin/audit/ActionCell';
import EntityCell from '@/components/admin/audit/EntityCell';
import ActorCell from '@/components/admin/audit/ActorCell';
import IpCell from '@/components/admin/audit/IpCell';
import CreatedAtCell from '@/components/admin/audit/CreatedAtCell';
import SecurityIcon from '@mui/icons-material/Security';
import HistoryIcon from '@mui/icons-material/History';
import StreamIcon from '@mui/icons-material/Stream';
import DownloadIcon from '@mui/icons-material/Download';

export default function AuditPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const {
    tab,
    setTab,
    selectedLog,
    setSelectedLog,
    timeframe,
    setTimeframe,
    page,
    setPage,
    limit,
    setLimit,
    streamLimit,
    setStreamLimit,
    stats,
    logs,
    stream,
    logsData,
    allLogs,
    totalLogs,
    streamData,
    exportToCSV,
  } = useAdminAudit();

  const logColumns: GridColDef[] = [
    {
      field: 'action',
      headerName: t('admin.audit.action'),
      width: 180,
      renderCell: (params: any) => <ActionCell action={params.value} />,
    },
    {
      field: 'entity',
      headerName: t('admin.audit.entity'),
      width: 140,
      renderCell: (params: any) => <EntityCell entity={params.value} />,
    },
    {
      field: 'actorId',
      headerName: t('admin.audit.actor'),
      flex: 1,
      minWidth: 180,
      renderCell: (params: any) => <ActorCell actorId={params.value} />,
    },
    {
      field: 'ip',
      headerName: t('admin.audit.ipAddress'),
      width: 150,
      renderCell: (params: any) => <IpCell ip={params.value} />,
    },
    {
      field: 'createdAt',
      headerName: t('admin.audit.created'),
      width: 180,
      renderCell: (params: any) => <CreatedAtCell createdAt={params.value} />,
      sortable: false,
    },
  ];

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title={t('admin.audit.title')} subtitle={t('admin.audit.subtitle')} />
        
        {/* Statistics Cards - только для Logs Tab */}
        {tab === 1 && (
          <StatisticsCards
            totalLogs={totalLogs}
            currentPage={page}
            perPage={limit}
          />
        )}

        <SectionCard title={t('admin.audit.sectionTitle')} subtitle={t('admin.audit.sectionSubtitle')}>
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
            <Tab label={`📊 ${t('admin.audit.stats')}`} icon={<SecurityIcon />} iconPosition="start" />
            <Tab label={`📋 ${t('admin.audit.logs')}`} icon={<HistoryIcon />} iconPosition="start" />
            <Tab label={`🔴 ${t('admin.audit.liveStream')}`} icon={<StreamIcon />} iconPosition="start" />
          </Tabs>

          {tab === 0 && (
            <StatsTab
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              stats={stats}
            />
          )}

          {tab === 1 && (
            logs.isLoading ? (
              <LoadingState />
            ) : logs.isError ? (
              <ErrorState error={logs.error} onRetry={logs.refetch} />
            ) : (
              <>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Tooltip title={t('admin.audit.exportTooltip')}>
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
                      {t('admin.audit.export')}
                    </Button>
                  </Tooltip>
                </Box>
                <PaginatedDataGrid
                  data={logsData}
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
                
                {!logs.isLoading && allLogs.length === 0 && (
                  <AuditEmptyState />
                )}
              </>
            )
          )}

          {tab === 2 && (
            <StreamTab
              streamLimit={streamLimit}
              onStreamLimitChange={setStreamLimit}
              stream={stream}
              streamData={streamData}
            />
          )}
        </SectionCard>

        <AuditLogDetailsDialog
          open={Boolean(selectedLog)}
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      </Box>
    </Fade>
  );
}
