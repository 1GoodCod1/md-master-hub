import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  Paper,
  Box,
  Container
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FilterListIcon from '@mui/icons-material/FilterList';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { encodeId } from '@/utils/id-encoder';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearUnreadLeads, RECENT_TTL } from '@/features/socket/socketSlice';
import { leadsApi, useLeadsMyListQuery, useLeadsUpdateStatusMutation } from '@/features/leads/leadsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { selectPlan } from '@/features/auth/selectors';
import { exportService } from '@/features/export/exportApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import DownloadIcon from '@mui/icons-material/Download';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { LEAD_STATUS_OPTIONS, type LeadStatus, type LeadFilterStatus } from '@/types/leads';

function extractItems(resp: any): any[] {
  const root = resp?.data ?? resp;
  if (!root) return [];

  if (Array.isArray(root)) return root;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.rows)) return root.rows;

  const nested = root?.data ?? root?.result ?? null;
  if (Array.isArray(nested)) return nested;
  if (Array.isArray(nested?.items)) return nested.items;

  return [];
}

export default function LeadsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<LeadFilterStatus>('ALL');

  useEffect(() => {
    dispatch(clearUnreadLeads());
  }, [dispatch]);

  const recentMap = useAppSelector((s) => s.socket.recent.leads);
  
  const plan = useAppSelector(selectPlan) ?? 'BASIC';
  const isPremium = plan === 'PREMIUM';
  
  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as any)?.data?.id ?? (myProfile.data as any)?.id ?? null;
  const accessToken = useAppSelector((state) => state.auth.tokens?.accessToken);

  const params = useMemo(() => {
    if (status === 'ALL') return undefined;
    return { status };
  }, [status]);

  const { data, isLoading, isError, error, refetch } = useLeadsMyListQuery(params);
  const items = extractItems(data);

  const [updateStatus, { isLoading: isUpdating }] = useLeadsUpdateStatusMutation();

  const isRecent = useCallback(
    (id: string) => {
      const t = recentMap?.[id];
      if (!t) return false;
      return Date.now() - t < RECENT_TTL;
    },
    [recentMap],
  );

  const onChangeStatus = async (id: string, next: LeadStatus) => {
    try {
      await updateStatus({ id, body: { status: next } }).unwrap();
      toast.success(t('leads.statusUpdated'));
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('leads.updateStatusFailed'));
    }
  };

  if (isLoading) return <LoadingState label={t('leads.loadingLeads')} />;
  if (isError) return <ErrorState  error={error} onRetry={refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader title={t('leads.title')} subtitle={t('leads.subtitle')} />
      
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterListIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {t('leads.myLeads')}
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('leads.status')}</InputLabel>
              <Select 
                label={t('leads.status')} 
                value={status} 
                onChange={(e) => setStatus(e.target.value as LeadFilterStatus)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="ALL">{t('common.all')}</MenuItem>
                {LEAD_STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {t(`leads.${s.toLowerCase()}` as any)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {isPremium && masterId && (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  onClick={async () => {
                    try {
                      await exportService.exportLeadsCSV(masterId, accessToken);
                      toast.success(t('export.leadsCSVSuccess'));
                    } catch (error: any) {
                      toast.error(error?.message || t('export.exportFailed'));
                    }
                  }}
                >
                  {t('export.exportCSV')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  onClick={async () => {
                    try {
                      await exportService.exportLeadsExcel(masterId, accessToken);
                      toast.success(t('export.leadsExcelSuccess'));
                    } catch (error: any) {
                      toast.error(error?.message || t('export.exportFailed'));
                    }
                  }}
                >
                  {t('export.exportExcel')}
                </Button>
              </>
            )}
          </Stack>
        </Box>

        {/* Content Section */}
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {!items.length ? (
            <EmptyState title={t('leads.noLeadsYet')} description={t('leads.noLeadsDescription')} />
          ) : (
            <Stack spacing={2.5}>
              {items.map((lead: any) => (
                <Card
                  key={lead.id}
                  elevation={0}
                  onMouseEnter={() => {
                    if (lead?.id) {
                      dispatch(leadsApi.util.prefetch('leadsById', { id: String(lead.id) }, { force: false }));
                    }
                  }}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: isRecent(String(lead.id)) 
                      ? 'rgba(25, 118, 210, 0.04)' 
                      : 'background.paper',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                      {/* Header Row */}
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                      >
                        <Stack spacing={1.5} sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.7 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {lead?.clientName ?? 'Lead'}
                            </Typography>
                          </Box>
                          
                          <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ gap: 1 }}>
                            {lead?.clientPhone && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                                <Typography variant="body2" color="text.secondary">
                                  {lead.clientPhone}
                                </Typography>
                              </Box>
                            )}
                            {lead?.createdAt && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                                <Typography variant="body2" color="text.secondary">
                                  {formatDateTimeString(lead.createdAt, locale)}
                                </Typography>
                              </Box>
                            )}
                          </Stack>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                          <StatusChip kind="lead" value={lead?.status} />
                          <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>{t('leads.setStatus')}</InputLabel>
                            <Select
                              label={t('leads.setStatus')}
                              value={(lead?.status as LeadStatus) ?? 'NEW'}
                              onChange={(e) => onChangeStatus(String(lead.id), e.target.value as LeadStatus)}
                              disabled={isUpdating}
                              sx={{ borderRadius: 2 }}
                            >
                              {LEAD_STATUS_OPTIONS.map((s) => (
                                <MenuItem key={s} value={s}>
                                  {t(`leads.${s.toLowerCase()}` as any)}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Stack>
                      </Stack>

                      {/* Message */}
                      {lead?.message ? (
                        <>
                          <Divider sx={{ my: 0.5 }} />
                          <Box
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              backgroundColor: 'action.hover',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <Typography variant="body1" sx={{ fontWeight: 500, lineHeight: 1.6 }}>
                              {lead.message}
                            </Typography>
                          </Box>
                        </>
                      ) : null}

                      {/* Actions */}
                      {lead?.id ? (
                        <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
                          <Button
                            variant="outlined"
                            size="medium"
                            startIcon={<ContentCopyIcon />}
                            onClick={() => {
                              navigator.clipboard.writeText(String(lead.id));
                              toast.success(t('common.copied'));
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
                            }}
                          >
                            {t('leads.copyId')}
                          </Button>

                          <Button
                            variant="contained"
                            size="medium"
                            endIcon={<OpenInNewIcon />}
                            onClick={() => nav(`/dashboard/leads/${encodeId(String(lead.id))}`)}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
                              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                              '&:hover': {
                                boxShadow: '0 6px 16px rgba(25, 118, 210, 0.4)',
                              },
                            }}
                          >
                            {t('leads.open')}
                          </Button>
                        </Stack>
                      ) : null}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      </Paper>
    </Container>
  );
}
