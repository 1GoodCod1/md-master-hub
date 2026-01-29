import { Alert, AlertTitle, Button, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

type Role = 'MASTER' | 'CLIENT';

interface VerificationRequiredBannerProps {
  role: Role;
  isVerified: boolean;
}

export function VerificationRequiredBanner({ role, isVerified }: VerificationRequiredBannerProps) {
  const { t } = useTranslation();

  if (isVerified) return null;
  if (role !== 'MASTER' && role !== 'CLIENT') return null;

  const verificationPath = role === 'MASTER' ? '/dashboard/verification' : '/client-dashboard/profile';
  const messageKey = role === 'MASTER'
    ? 'verificationBanner.messageMaster'
    : 'verificationBanner.messageClient';

  return (
    <Alert
      severity="warning"
      icon={<VerifiedUserIcon />}
      sx={{
        borderRadius: 2,
        mb: 2,
        '& .MuiAlert-message': { width: '100%' },
      }}
    >
      <AlertTitle sx={{ fontWeight: 700 }}>
        {t('verificationBanner.title', { defaultValue: 'Verification required' })}
      </AlertTitle>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 0.5 }}>
        <span>
          {t(messageKey, {
            defaultValue: role === 'MASTER'
              ? 'Verify your account to add photos to your gallery and unlock all features.'
              : 'Verify your phone to add photos to your gallery and unlock all features.',
          })}
        </span>
        <Button
          component={RouterLink}
          to={verificationPath}
          variant="contained"
          size="small"
          color="warning"
          sx={{ fontWeight: 600, flexShrink: 0 }}
        >
          {t('verificationBanner.verifyNow', { defaultValue: 'Verify now' })}
        </Button>
      </Box>
    </Alert>
  );
}
