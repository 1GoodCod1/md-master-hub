import { Box, Fade, Grid, Paper } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { useAdminReports } from '@/hooks/admin/reports/useAdminReports';
import StatisticsCards from '@/components/admin/reports/StatisticsCards';
import ReportsFilters from '@/components/admin/reports/ReportsFilters';
import ReportCard from '@/components/admin/reports/ReportCard';
import ReportsEmptyState from '@/components/admin/reports/ReportsEmptyState';
import ReportReviewDialog from '@/components/admin/reports/ReportReviewDialog';

export default function ReportsAdminPage() {
  const { t } = useTranslation();

  const {
    statusFilter,
    setStatusFilter,
    selectedReport,
    openDialog,
    action,
    setAction,
    notes,
    setNotes,
    reportsList,
    isLoading,
    isError,
    error,
    refetch,
    statistics,
    updateStatusLoading,
    exportToCSV,
    handleOpenDialog,
    handleCloseDialog,
    handleUpdateStatus,
  } = useAdminReports();

  if (isLoading) return <CardsSkeleton count={5} />;
  if (isError) return <ErrorState error={error as any} onRetry={refetch} />;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title={t('admin.reports.title')} subtitle={t('admin.reports.subtitle')} />

        <StatisticsCards
          totalReports={statistics.totalReports}
          pendingReports={statistics.pendingReports}
          reviewedReports={statistics.reviewedReports}
          resolvedReports={statistics.resolvedReports}
          rejectedReports={statistics.rejectedReports}
        />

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
          <ReportsFilters
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            reportsListLength={reportsList.length}
            onExport={exportToCSV}
          />
        </Paper>

        {reportsList.length === 0 ? (
          <ReportsEmptyState statusFilter={statusFilter} />
        ) : (
          <Grid container spacing={3}>
            {reportsList.map((report: any) => (
              <Grid item xs={12} key={report.id}>
                <ReportCard report={report} onOpenDialog={handleOpenDialog} />
              </Grid>
            ))}
          </Grid>
        )}

        <ReportReviewDialog
          open={openDialog}
          selectedReport={selectedReport}
          action={action}
          notes={notes}
          isLoading={updateStatusLoading}
          onClose={handleCloseDialog}
          onActionChange={setAction}
          onNotesChange={setNotes}
          onUpdateStatus={handleUpdateStatus}
        />
      </Box>
    </Fade>
  );
}
