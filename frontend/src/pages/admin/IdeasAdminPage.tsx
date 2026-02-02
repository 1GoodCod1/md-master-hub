import { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Alert,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Check,
  Close,
  HourglassEmpty,
  Build,
  Visibility,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useIdeasListQuery, useIdeaUpdateStatusMutation } from '@/features/ideas/ideasApi';
import { IdeaStatusFilter, IdeaStatus, type Idea } from '@/types/ideas';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';

export default function IdeasAdminPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const [selectedIdea, setSelectedIdea] = useState<any>(null);
  const [moderationDialogOpen, setModerationDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<IdeaStatus>(IdeaStatus.APPROVED);
  const [adminNote, setAdminNote] = useState('');

  const { data, isLoading, error } = useIdeasListQuery({
    page: 1,
    limit: 50,
    status: IdeaStatusFilter.ALL,
    sortBy: 'CREATED_AT' as any,
  });

  const [updateStatus, { isLoading: isUpdating }] = useIdeaUpdateStatusMutation();

  const handleOpenModeration = (idea: any) => {
    setSelectedIdea(idea);
    setNewStatus(idea.status);
    setAdminNote(idea.adminNote || '');
    setModerationDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedIdea) return;

    try {
      await updateStatus({
        id: selectedIdea.id,
        body: {
          status: newStatus,
          adminNote: adminNote.trim() || undefined,
        },
      }).unwrap();
      setModerationDialogOpen(false);
      setSelectedIdea(null);
      setAdminNote('');
    } catch (err) {
      console.error('Failed to update idea status:', err);
    }
  };

  const getStatusColor = (status: IdeaStatus) => {
    switch (status) {
      case IdeaStatus.PENDING:
        return 'warning';
      case IdeaStatus.APPROVED:
        return 'success';
      case IdeaStatus.REJECTED:
        return 'error';
      case IdeaStatus.IMPLEMENTED:
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: IdeaStatus) => {
    switch (status) {
      case IdeaStatus.PENDING:
        return <HourglassEmpty fontSize="small" />;
      case IdeaStatus.APPROVED:
        return <Check fontSize="small" />;
      case IdeaStatus.REJECTED:
        return <Close fontSize="small" />;
      case IdeaStatus.IMPLEMENTED:
        return <Build fontSize="small" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: IdeaStatus) => {
    switch (status) {
      case IdeaStatus.PENDING:
        return t('ideas.status.pending');
      case IdeaStatus.APPROVED:
        return t('ideas.status.approved');
      case IdeaStatus.REJECTED:
        return t('ideas.status.rejected');
      case IdeaStatus.IMPLEMENTED:
        return t('ideas.status.implemented');
      default:
        return status;
    }
  };

  const getAuthorName = (idea: any) => {
    if (idea.author.masterProfile) {
      return `${idea.author.masterProfile.firstName} ${idea.author.masterProfile.lastName}`;
    }
    return idea.author.email;
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        💡 {t('ideas.admin.title')}
      </Typography>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('ideas.errors.loadFailed')}
        </Alert>
      )}

      {!isLoading && data?.ideas && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('ideas.admin.table.title')}</TableCell>
                <TableCell>{t('ideas.admin.table.description')}</TableCell>
                <TableCell>{t('ideas.admin.table.author')}</TableCell>
                <TableCell>{t('ideas.admin.table.status')}</TableCell>
                <TableCell align="center">{t('ideas.admin.table.votes')}</TableCell>
                <TableCell>{t('ideas.admin.table.date')}</TableCell>
                <TableCell align="center">{t('ideas.admin.table.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.ideas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography color="text.secondary" py={2}>
                      {t('ideas.admin.noIdeas')}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data.ideas.map((idea: Idea) => (
                  <TableRow key={idea.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {idea.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          maxWidth: 300,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {idea.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{getAuthorName(idea)}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {idea.author.role}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(idea.status)}
                        color={getStatusColor(idea.status)}
                        size="small"
                        icon={getStatusIcon(idea.status) || undefined}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="h6">{idea.votesCount}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDateShort(idea.createdAt, locale)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={t('ideas.admin.moderate')}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenModeration(idea)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Moderation Dialog */}
      <Dialog
        open={moderationDialogOpen}
        onClose={() => !isUpdating && setModerationDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('ideas.admin.moderateTitle')}</DialogTitle>
        <DialogContent>
          {selectedIdea && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {selectedIdea.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedIdea.description}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  {t('ideas.card.author', { name: getAuthorName(selectedIdea) })}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('ideas.admin.table.votes')}: {selectedIdea.votesCount}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  {t('ideas.admin.newStatus')}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant={newStatus === IdeaStatus.APPROVED ? 'contained' : 'outlined'}
                    color="success"
                    onClick={() => setNewStatus(IdeaStatus.APPROVED)}
                    startIcon={<Check />}
                  >
                    {t('ideas.admin.approve')}
                  </Button>
                  <Button
                    variant={newStatus === IdeaStatus.REJECTED ? 'contained' : 'outlined'}
                    color="error"
                    onClick={() => setNewStatus(IdeaStatus.REJECTED)}
                    startIcon={<Close />}
                  >
                    {t('ideas.admin.reject')}
                  </Button>
                  <Button
                    variant={newStatus === IdeaStatus.IMPLEMENTED ? 'contained' : 'outlined'}
                    color="info"
                    onClick={() => setNewStatus(IdeaStatus.IMPLEMENTED)}
                    startIcon={<Build />}
                  >
                    {t('ideas.admin.markImplemented')}
                  </Button>
                </Stack>
              </Box>

              <TextField
                label={t('ideas.admin.adminNoteField')}
                fullWidth
                multiline
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder={t('ideas.admin.adminNotePlaceholder')}
                inputProps={{ maxLength: 500 }}
                helperText={t('ideas.admin.adminNoteHelper', { count: adminNote.length })}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModerationDialogOpen(false)} disabled={isUpdating}>
            {t('ideas.admin.cancel')}
          </Button>
          <Button
            onClick={handleUpdateStatus}
            variant="contained"
            disabled={isUpdating}
          >
            {isUpdating ? <CircularProgress size={24} /> : t('ideas.admin.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
