import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Typography,
  Paper,
  Box,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Divider,
  Chip,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useTranslation } from 'react-i18next';
import { usePaymentsMyQuery } from '@/features/payments/paymentsApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import { unwrapList } from '@/utils/unwrapList';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import {
  PAYMENT_STATUS_OPTIONS,
  type PaymentFilterStatus,
} from '@/types/payments';
import type { SortOrderNewestOldest } from '@/types/ui';

export default function PaymentsPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const [statusFilter, setStatusFilter] = useState<PaymentFilterStatus>('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrderNewestOldest>('newest');
  
  const q = usePaymentsMyQuery();

  const allItems = unwrapList(q.data);
  
  const filteredAndSortedItems = useMemo(() => {
    let filtered = allItems;
    if (statusFilter !== 'ALL') {
      filtered = allItems.filter((p: { status?: string }) => p.status === statusFilter);
    }
    const sorted = [...filtered].sort((a: any, b: any) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      
      if (sortOrder === 'newest') {
        return dateB - dateA; 
      } else {
        return dateA - dateB; 
      }
    });
    
    return sorted;
  }, [allItems, statusFilter, sortOrder]);

  if (q.isLoading) return <LoadingState label={t('payments.loading')} />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const formatAmount = (amount: string | number, currency: string = 'MDL') => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `${numAmount.toFixed(2)} ${currency}`;
  };

  const getTariffTypeLabel = (type: string) => {
    return t(`payments.tariff.${type.toLowerCase()}`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader 
        title={t('payments.title')} 
        subtitle={t('payments.subtitle')} 
      />
      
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
              {t('payments.myPayments')}
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('payments.status')}</InputLabel>
              <Select 
                label={t('payments.status')} 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value as PaymentFilterStatus)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="ALL">{t('common.all')}</MenuItem>
                {PAYMENT_STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {t(`payments.${s.toLowerCase()}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('payments.sortBy')}</InputLabel>
              <Select 
                label={t('payments.sortBy')} 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value as SortOrderNewestOldest)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="newest">{t('payments.newest')}</MenuItem>
                <MenuItem value="oldest">{t('payments.oldest')}</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        {/* Content Section */}
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {!filteredAndSortedItems.length ? (
            <EmptyState 
              title={t('payments.noPaymentsYet')} 
              description={t('payments.noPaymentsDescription')} 
            />
          ) : (
            <Stack spacing={2.5}>
              {filteredAndSortedItems.map((payment: any) => (
                <Card
                  key={payment.id}
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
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
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                            <PaymentIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.7 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {getTariffTypeLabel(payment?.tariffType || 'BASIC')}
                            </Typography>
                            <Chip 
                              label={getTariffTypeLabel(payment?.tariffType || 'BASIC')}
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AttachMoneyIcon sx={{ fontSize: 18, color: 'success.main', opacity: 0.7 }} />
                            <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                              {formatAmount(payment?.amount || 0, payment?.currency || 'MDL')}
                            </Typography>
                          </Box>
                        </Stack>

                        <StatusChip kind="payment" value={payment?.status} />
                      </Stack>

                      <Divider sx={{ my: 0.5 }} />

                      {/* Details */}
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" sx={{ gap: 2 }}>
                        {payment?.paidAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                            <Typography variant="body2" color="text.secondary">
                              <strong>{t('payments.paidAt')}:</strong>{' '}
                              {formatDateTimeString(payment.paidAt, locale)}
                            </Typography>
                          </Box>
                        )}
                        
                        {payment?.expiresAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                            <Typography variant="body2" color="text.secondary">
                              <strong>{t('payments.expiresAt')}:</strong>{' '}
                              {formatDateTimeString(payment.expiresAt, locale)}
                            </Typography>
                          </Box>
                        )}
                        
                        {payment?.createdAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary', opacity: 0.7 }} />
                            <Typography variant="body2" color="text.secondary">
                              <strong>{t('payments.createdAt')}:</strong>{' '}
                              {formatDateTimeString(payment.createdAt, locale)}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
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
