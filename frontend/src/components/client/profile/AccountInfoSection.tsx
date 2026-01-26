import { Card, CardContent, Typography, Stack, Divider, Box, Alert, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import PersonIcon from '@mui/icons-material/Person';
import VerifiedIcon from '@mui/icons-material/Verified';
import { PhoneVerification } from '@/components/security/PhoneVerification';
import AccountInfoField from './AccountInfoField';

interface AccountInfoSectionProps {
  user: any;
  phoneVerified: boolean;
  onPhoneVerified: () => void;
  onPhoneAlreadyVerified: () => void;
}

export default function AccountInfoSection({ 
  user, 
  phoneVerified, 
  onPhoneVerified, 
  onPhoneAlreadyVerified 
}: AccountInfoSectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.3)'
            : '0 8px 24px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            mb: 3,
            color: 'text.primary',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <BadgeIcon sx={{ fontSize: 24, color: isDark ? '#ff8a50' : '#4A90E2' }} />
          {t('clientProfile.accountInfo', 'Account Information')}
        </Typography>

        <Stack spacing={3}>
          <AccountInfoField
            icon={
              <EmailIcon
                sx={{
                  fontSize: 20,
                  color: isDark ? '#ff8a50' : '#4A90E2',
                }}
              />
            }
            label={t('clientProfile.email', 'Email')}
            value={user?.email || '—'}
          />

          <Divider sx={{ borderColor: 'divider' }} />

          <AccountInfoField
            icon={
              <PhoneIcon
                sx={{
                  fontSize: 20,
                  color: isDark ? '#ff8a50' : '#4A90E2',
                }}
              />
            }
            label={t('clientProfile.phone', 'Phone')}
            value={user?.phone || '—'}
            verified={phoneVerified}
            verificationComponent={
              phoneVerified ? (
                <Alert
                  severity="success"
                  icon={<VerifiedIcon />}
                  sx={{ mt: 2, pl: 4.5, borderRadius: 2 }}
                >
                  {t('clientProfile.youAreVerified', { defaultValue: 'Success! You are verified.' })}
                </Alert>
              ) : (
                <Box sx={{ mt: 2, pl: 4.5 }}>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    {t('clientProfile.phoneNotVerified', { defaultValue: 'Phone not verified. Verify for better security!' })}
                  </Alert>
                  <PhoneVerification
                    onVerified={onPhoneVerified}
                    onAlreadyVerified={onPhoneAlreadyVerified}
                  />
                </Box>
              )
            }
          />

          <Divider sx={{ borderColor: 'divider' }} />

          <AccountInfoField
            icon={
              <PersonIcon
                sx={{
                  fontSize: 20,
                  color: isDark ? '#ff8a50' : '#4A90E2',
                }}
              />
            }
            label={t('clientProfile.role', 'Role')}
            value={user?.role || 'CLIENT'}
          />
        </Stack>
      </CardContent>
    </Card>
  );
}
