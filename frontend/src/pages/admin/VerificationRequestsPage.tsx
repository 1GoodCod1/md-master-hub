import { Box, Fade, Paper } from '@mui/material';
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
import { useTranslation } from 'react-i18next';

export default function VerificationRequestsPage() {
  const { t } = useTranslation();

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
      headerName: 'Master',
      minWidth: 200,
      flex: 1,
      renderCell: (params) => <MasterCell master={params.row.master} />,
    },
    {
      field: 'email',
      headerName: 'Email',
      minWidth: 200,
      flex: 1,
      renderCell: (params) => (
        <EmailCell email={params.row.master?.user?.email} />
      ),
    },
    {
      field: 'phone',
      headerName: 'Phone',
      minWidth: 150,
      renderCell: (params) => (
        <PhoneCell phone={params.row.phone} />
      ),
    },
    {
      field: 'documentType',
      headerName: 'Document Type',
      minWidth: 150,
      renderCell: (params) => (
        <DocumentTypeCell documentType={params.row.documentType} />
      ),
    },
    {
      field: 'documentNumber',
      headerName: 'Document Number',
      minWidth: 150,
      renderCell: (params) => (
        <DocumentNumberCell documentNumber={params.row.documentNumber} />
      ),
    },
    {
      field: 'submittedAt',
      headerName: 'Submitted',
      minWidth: 180,
      renderCell: (params) => (
        <SubmittedAtCell submittedAt={params.row.submittedAt} />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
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
          title={t('verification.requestsTitle', { defaultValue: 'Verification Requests' })} 
          subtitle={t('verification.requestsSubtitle', { defaultValue: 'Review and approve master verification requests' })}
        />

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
