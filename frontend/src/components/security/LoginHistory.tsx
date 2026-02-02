import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { CheckCircle, Cancel, Computer, CalendarToday } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useSecurityLoginHistoryQuery } from '@/features/security/securityApi';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { getBrowserName } from '@/utils/browser';

export const LoginHistory: React.FC = () => {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const { data, isLoading: loading, error: queryError } = useSecurityLoginHistoryQuery();
  
  const history = Array.isArray(data) 
    ? data 
    : (data as any)?.data || [];
  
  const error = queryError ? t('security.loadHistoryError') : null;

  const formatDate = (dateString: string) => formatDateTimeString(dateString, locale);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <>
      {history.length === 0 ? (
        <Typography color="text.secondary">
          {t('security.loginHistoryEmpty')}
        </Typography>
      ) : (
        <List>
          {history.map((record: any) => (
            <ListItem
              key={record.id}
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                mb: 1,
              }}
            >
              <ListItemText
                primaryTypographyProps={{ component: 'div' }}
                secondaryTypographyProps={{ component: 'div' }}
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {record.success ? (
                      <CheckCircle color="success" fontSize="small" />
                    ) : (
                      <Cancel color="error" fontSize="small" />
                    )}
                    <Chip
                      label={record.success ? t('security.success') : t('security.failure')}
                      color={record.success ? 'success' : 'error'}
                      size="small"
                    />
                    {!record.success && record.failReason && (
                      <Typography variant="caption" color="error">
                        ({record.failReason})
                      </Typography>
                    )}
                  </Box>
                }
                secondary={
                  <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      <CalendarToday fontSize="small" sx={{ fontSize: 14 }} />
                      <Typography variant="caption">
                        {formatDate(record.createdAt)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                      <Computer fontSize="small" sx={{ fontSize: 14 }} />
                      <Typography variant="caption">
                        {t('security.ipAddress')}: {record.ipAddress || '—'} | {t('security.browser')}: {getBrowserName(record.userAgent ?? null)}
                      </Typography>
                    </Box>
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      )}
    </>
  );
};
