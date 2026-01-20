import React, { useState } from 'react';
import { Container, Grid, Paper, Typography, Button, Stack, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, List, ListItem, ListItemButton, ListItemText, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useReportsMyQuery, useReportsCreateMutation } from '@/features/reports/reportsApi';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import AddIcon from '@mui/icons-material/Add';
import toast from 'react-hot-toast';

export default function ClientReportsPage() {
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const [openSelectMasterDialog, setOpenSelectMasterDialog] = useState(false);
  const [selectedMaster, setSelectedMaster] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');

  const reports = useReportsMyQuery();
  const leads = useLeadsMyListQuery();
  const [createReport, createState] = useReportsCreateMutation();

  const reportsList = reports.data?.data ?? reports.data ?? [];
  const leadsList = leads.data?.data ?? leads.data ?? [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'REVIEWED': return 'info';
      case 'RESOLVED': return 'success';
      case 'REJECTED': return 'error';
      default: return 'default';
    }
  };

  const handleOpenSelectMasterDialog = () => {
    if (leadsList.length === 0) {
      toast.error(t('reports.noLeads'));
      return;
    }
    setOpenSelectMasterDialog(true);
  };

  const handleOpenDialog = (master: any) => {
    // Проверяем, есть ли lead к этому мастеру
    const hasLead = leadsList.some((lead: any) => lead.masterId === master.id);
    if (!hasLead) {
      toast.error(t('reports.noLeadError'));
      return;
    }
    setSelectedMaster(master);
    setOpenSelectMasterDialog(false);
    setOpenDialog(true);
    setReason('');
    setDescription('');
  };

  const handleCreateReport = async () => {
    if (!selectedMaster || !reason || !description) {
      toast.error(t('reports.fillAllFields'));
      return;
    }

    try {
      const lead = leadsList.find((l: any) => l.masterId === selectedMaster.id);
      await createReport({
        masterId: selectedMaster.id,
        leadId: lead?.id,
        reason,
        description,
      }).unwrap();
      toast.success(t('reports.created'));
      setOpenDialog(false);
      setSelectedMaster(null);
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('reports.createFailed'));
    }
  };

  if (reports.isLoading || leads.isLoading) return <CardsSkeleton count={5} />;
  if (reports.isError) return <ErrorState error={reports.error as any} onRetry={reports.refetch} />;

  // Get unique masters from leads
  const mastersFromLeads = leadsList
    .map((lead: any) => lead.master)
    .filter((master: any, index: number, self: any[]) => 
      master && self.findIndex((m: any) => m?.id === master.id) === index
    );

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.reports')}
        subtitle={t('clientDashboard.reportsSubtitle')}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenSelectMasterDialog}
          >
            {t('reports.createReport')}
          </Button>
        }
      />

      {reportsList.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4, borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
            {t('reports.noReports')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('reports.noReportsDescription')}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {reportsList.map((report: any) => (
            <Grid item xs={12} key={report.id}>
              <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ReportProblemIcon color="error" />
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {report.master?.firstName} {report.master?.lastName}
                      </Typography>
                      <Chip
                        label={t(`reports.status.${report.status}`)}
                        color={getStatusColor(report.status) as any}
                        size="small"
                      />
                    </Stack>
                  </Stack>
                  <Typography variant="body2">
                    <strong>{t('reports.reason')}:</strong> {report.reason}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {report.description}
                  </Typography>
                  {report.notes && (
                    <Typography variant="body2" color="text.secondary">
                      <strong>{t('reports.adminNotes')}:</strong> {report.notes}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(report.createdAt).toLocaleString()}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={openSelectMasterDialog} onClose={() => setOpenSelectMasterDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('reports.selectMaster')}</DialogTitle>
        <DialogContent>
          {mastersFromLeads.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
              {t('reports.noLeads')}
            </Typography>
          ) : (
            <List>
              {mastersFromLeads.map((master: any, index: number) => (
                <React.Fragment key={master?.id || index}>
                  <ListItem disablePadding>
                    <ListItemButton onClick={() => handleOpenDialog(master)}>
                      <ListItemText
                        primary={`${master?.firstName || ''} ${master?.lastName || ''}`.trim() || t('reports.unknownMaster')}
                        secondary={master?.category?.name || ''}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < mastersFromLeads.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSelectMasterDialog(false)}>{t('common.cancel')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('reports.createReport')}</DialogTitle>
        <DialogContent>
          {selectedMaster && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('reports.reportingMaster')}: <strong>{selectedMaster.firstName} {selectedMaster.lastName}</strong>
            </Typography>
          )}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label={t('reports.reason')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label={t('reports.description')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            onClick={handleCreateReport}
            disabled={createState.isLoading || !reason || !description}
          >
            {createState.isLoading ? t('common.loading') : t('reports.submit')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
