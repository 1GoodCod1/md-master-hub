import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Stack,
  Chip,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  IconButton,
  Alert,
  Pagination,
  CircularProgress,
} from '@mui/material';
import {
  ThumbUp,
  ThumbUpOutlined,
  Add,
  FilterList,
  Sort,
  Check,
  Close,
  HourglassEmpty,
  Build,
} from '@mui/icons-material';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import {
  useIdeasListQuery,
  useIdeaCreateMutation,
  useIdeaToggleVoteMutation,
} from '@/features/ideas/ideasApi';
import { IdeaStatusFilter, IdeaSortBy, IdeaStatus, type Idea } from '@/types/ideas';

export default function IdeasPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const isAuthed = useAppSelector(selectIsAuthed);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<IdeaStatusFilter>(IdeaStatusFilter.ALL);
  const [sortBy, setSortBy] = useState<IdeaSortBy>(IdeaSortBy.VOTES);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDescription, setNewIdeaDescription] = useState('');

  const { data, isLoading, error } = useIdeasListQuery({
    page,
    limit: 20,
    status: statusFilter,
    sortBy,
  });

  const [createIdea, { isLoading: isCreating }] = useIdeaCreateMutation();
  const [toggleVote] = useIdeaToggleVoteMutation();

  const handleCreateIdea = async () => {
    if (!newIdeaTitle.trim() || !newIdeaDescription.trim()) return;

    try {
      await createIdea({
        title: newIdeaTitle.trim(),
        description: newIdeaDescription.trim(),
      }).unwrap();
      setCreateDialogOpen(false);
      setNewIdeaTitle('');
      setNewIdeaDescription('');
    } catch (err) {
      console.error('Failed to create idea:', err);
    }
  };

  const handleVote = async (ideaId: string) => {
    if (!isAuthed) {
      alert(t('ideas.vote.loginRequired'));
      return;
    }
    try {
      await toggleVote(ideaId).unwrap();
    } catch (err) {
      console.error('Failed to toggle vote:', err);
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
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom fontWeight="bold">
          💡 {t('ideas.title')}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {t('ideas.subtitle')}
        </Typography>

        {!isAuthed && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {t('ideas.loginToVote')}
          </Alert>
        )}

        {/* Controls */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
          {isAuthed && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCreateDialogOpen(true)}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {t('ideas.suggest')}
            </Button>
          )}

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('ideas.filter.status')}</InputLabel>
            <Select
              value={statusFilter}
              label={t('ideas.filter.status')}
              onChange={(e) => {
                setStatusFilter(e.target.value as IdeaStatusFilter);
                setPage(1);
              }}
              startAdornment={<FilterList fontSize="small" sx={{ mr: 1 }} />}
            >
              <MenuItem value={IdeaStatusFilter.ALL}>{t('ideas.status.all')}</MenuItem>
              <MenuItem value={IdeaStatusFilter.PENDING}>{t('ideas.status.pending')}</MenuItem>
              <MenuItem value={IdeaStatusFilter.APPROVED}>{t('ideas.status.approved')}</MenuItem>
              <MenuItem value={IdeaStatusFilter.REJECTED}>{t('ideas.status.rejected')}</MenuItem>
              <MenuItem value={IdeaStatusFilter.IMPLEMENTED}>{t('ideas.status.implemented')}</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('ideas.filter.sort')}</InputLabel>
            <Select
              value={sortBy}
              label={t('ideas.filter.sort')}
              onChange={(e) => {
                setSortBy(e.target.value as IdeaSortBy);
                setPage(1);
              }}
              startAdornment={<Sort fontSize="small" sx={{ mr: 1 }} />}
            >
              <MenuItem value={IdeaSortBy.VOTES}>{t('ideas.sortBy.votes')}</MenuItem>
              <MenuItem value={IdeaSortBy.CREATED_AT}>{t('ideas.sortBy.createdAt')}</MenuItem>
              <MenuItem value={IdeaSortBy.UPDATED_AT}>{t('ideas.sortBy.updatedAt')}</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>

      {/* Loading State */}
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('ideas.errors.loadFailed')}
        </Alert>
      )}

      {/* Ideas List */}
      {!isLoading && data?.ideas && (
        <>
          <Stack spacing={2}>
            {data.ideas.length === 0 ? (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {t('ideas.noIdeas')}
                </Typography>
              </Paper>
            ) : (
              data.ideas.map((idea: Idea) => (
                <Card key={idea.id} elevation={1}>
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      {/* Vote Button */}
                      <Stack alignItems="center" sx={{ minWidth: 60 }}>
                        <IconButton
                          color={idea.hasVoted ? 'primary' : 'default'}
                          onClick={() => handleVote(idea.id)}
                          disabled={idea.status !== IdeaStatus.APPROVED}
                        >
                          {idea.hasVoted ? <ThumbUp /> : <ThumbUpOutlined />}
                        </IconButton>
                        <Typography variant="h6" fontWeight="bold">
                          {idea.votesCount}
                        </Typography>
                      </Stack>

                      {/* Content */}
                      <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                          <Typography variant="h6" fontWeight="bold">
                            {idea.title}
                          </Typography>
                          <Chip
                            label={getStatusLabel(idea.status)}
                            color={getStatusColor(idea.status)}
                            size="small"
                            icon={getStatusIcon(idea.status) || undefined}
                          />
                        </Stack>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {idea.description}
                        </Typography>

                        <Stack direction="row" spacing={2} alignItems="center">
                          <Typography variant="caption" color="text.secondary">
                            {t('ideas.card.author', { name: getAuthorName(idea) })}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDateShort(idea.createdAt, locale)}
                          </Typography>
                        </Stack>

                        {idea.adminNote && (
                          <Alert severity="info" sx={{ mt: 2 }}>
                            <Typography variant="body2">
                              <strong>{t('ideas.card.adminNote')}</strong> {idea.adminNote}
                            </Typography>
                          </Alert>
                        )}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ))
            )}
          </Stack>

          {/* Pagination */}
          {data?.pagination && data.pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={data.pagination.totalPages}
                page={page}
                onChange={(_, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* Create Idea Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => !isCreating && setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t('ideas.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t('ideas.create.titleField')}
              fullWidth
              value={newIdeaTitle}
              onChange={(e) => setNewIdeaTitle(e.target.value)}
              placeholder={t('ideas.create.titlePlaceholder')}
              inputProps={{ maxLength: 200 }}
              helperText={t('ideas.create.titleHelper', { count: newIdeaTitle.length })}
            />
            <TextField
              label={t('ideas.create.descriptionField')}
              fullWidth
              multiline
              rows={6}
              value={newIdeaDescription}
              onChange={(e) => setNewIdeaDescription(e.target.value)}
              placeholder={t('ideas.create.descriptionPlaceholder')}
              inputProps={{ maxLength: 2000 }}
              helperText={t('ideas.create.descriptionHelper', { count: newIdeaDescription.length })}
            />
            <Alert severity="info">
              {t('ideas.create.moderationNote')}
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)} disabled={isCreating}>
            {t('ideas.create.cancel')}
          </Button>
          <Button
            onClick={handleCreateIdea}
            variant="contained"
            disabled={
              isCreating ||
              newIdeaTitle.trim().length < 5 ||
              newIdeaDescription.trim().length < 20
            }
          >
            {isCreating ? <CircularProgress size={24} /> : t('ideas.create.submit')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
