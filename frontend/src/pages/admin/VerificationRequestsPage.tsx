import { Box, Fade, Paper, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAdminVerificationRequests } from '@/hooks/admin/verification/useAdminVerificationRequests';
import ReviewDialog from '@/components/admin/verification/ReviewDialog';
import MasterCell from '@/components/admin/verification/MasterCell';
import EmailCell from '@/components/admin/verification/EmailCell';
import PhoneCell from '@/components/admin/verification/PhoneCell';
import DocumentTypeCell from '@/components/admin/verification/DocumentTypeCell';
import DocumentNumberCell from '@/components/admin/verification/DocumentNumberCell';
import SubmittedAtCell from '@/components/admin/verification/SubmittedAtCell';
import ActionsCell from '@/components/admin/verification/ActionsCell';
import { useGetVerificationStatsQuery } from '@/features/verification/verificationApi';
import { useTranslation } from 'react-i18next';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

export default function VerificationRequestsPage() {
  const { t } = useTranslation();
  const { data: statsData } = useGetVerificationStatsQuery();
  const stats = (statsData as any)?.data ?? statsData;
  const approvedCount = stats?.approvedCount ?? 0;
  const first100Limit = stats?.first100Limit ?? 100;

  const {
    page,
    setPage,
    limit,
    setLimit,
    reviewDialogOpen,
    decision,
    notes,
    isLoading,
    isError,
    error,
    refetch,
    verifications,
    meta,
    detail,
    isLoadingDetail,
    detailError,
    isReviewing,
    handleReview,
    handleOpenDetails,
    handleCloseDialog,
    setDecision,
    setNotes,
    refetchDetail,
  } = useAdminVerificationRequests();

  const columns: GridColDef[] = [
    {
      field: 'master',
      headerName: t('admin.masters.master'),
      minWidth: 200,
      flex: 1,
      renderCell: (params) => <MasterCell master={params.row.master} />,
    },
    {
      field: 'email',
      headerName: t('admin.users.email'),
      minWidth: 200,
      flex: 1,
      renderCell: (params) => (
        <EmailCell email={params.row.master?.user?.email} />
      ),
    },
    {
      field: 'phone',
      headerName: t('verification.phone'),
      minWidth: 150,
      renderCell: (params) => (
        <PhoneCell phone={params.row.phone} />
      ),
    },
    {
      field: 'documentType',
      headerName: t('verification.documentType'),
      minWidth: 150,
      renderCell: (params) => (
        <DocumentTypeCell documentType={params.row.documentType} />
      ),
    },
    {
      field: 'documentNumber',
      headerName: t('verification.documentNumber'),
      minWidth: 150,
      renderCell: (params) => (
        <DocumentNumberCell documentNumber={params.row.documentNumber} />
      ),
    },
    {
      field: 'submittedAt',
      headerName: t('verification.submittedAt'),
      minWidth: 180,
      renderCell: (params) => (
        <SubmittedAtCell submittedAt={params.row.submittedAt} />
      ),
    },
    {
      field: 'actions',
      headerName: t('admin.users.actions'),
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <ActionsCell id={params.row.id} onReview={handleOpenDetails} />
      ),
    },
  ];

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader 
          title={t('verification.requestsTitle')} 
          subtitle={t('verification.requestsSubtitle')}
        />

        {/* First 100 banner — одобрено N/100 */}
        <Paper
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 2,
            border: '2px solid',
            borderColor: approvedCount < first100Limit ? 'warning.main' : 'divider',
            bgcolor: 'background.paper',
            background: approvedCount < first100Limit
              ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(234, 88, 12, 0.06) 100%)'
              : undefined,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <VerifiedUserIcon sx={{ color: approvedCount < first100Limit ? 'warning.main' : 'text.secondary', fontSize: 32 }} />
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {t('verification.first100Banner', { count: approvedCount, total: first100Limit })}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {t('verification.first100BannerHint')}
            </Typography>
          </Box>
        </Paper>

        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <PaginatedDataGrid
            data={{ items: verifications, meta }}
            loading={isLoading}
            page={page}
            limit={limit}
            columns={columns}
            onPageChange={(newPage: number, newLimit: number) => {
              setPage(newPage);
              setLimit(newLimit);
            }}
          />
        </Paper>

        <ReviewDialog
          open={reviewDialogOpen}
          detail={detail}
          isLoadingDetail={isLoadingDetail}
          detailError={detailError}
          onRefetchDetail={refetchDetail}
          decision={decision}
          notes={notes}
          isReviewing={isReviewing}
          onDecisionChange={setDecision}
          onNotesChange={setNotes}
          onClose={handleCloseDialog}
          onReview={handleReview}
        />
      </Box>
    </Fade>
  );
}
