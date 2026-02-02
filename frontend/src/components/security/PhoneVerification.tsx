import React, { useState, useRef, useEffect } from 'react';
import { Alert, Button, TextField, Box, Typography, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { formatTimeOnly, getLocaleFromLanguage } from '@/utils/date';
import {
  usePhoneVerificationSendCodeMutation,
  usePhoneVerificationVerifyMutation,
} from '@/features/security/securityApi';

interface PhoneVerificationProps {
  onVerified?: () => void;
  onAlreadyVerified?: () => void;
}

export const PhoneVerification: React.FC<PhoneVerificationProps> = ({ onVerified, onAlreadyVerified }) => {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState<'initial' | 'code'>('initial');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const verifiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sendCodeMutation, { isLoading: isSending }] = usePhoneVerificationSendCodeMutation();
  const [verifyCodeMutation, { isLoading: isVerifying }] = usePhoneVerificationVerifyMutation();

  useEffect(() => {
    return () => {
      if (verifiedTimeoutRef.current) clearTimeout(verifiedTimeoutRef.current);
    };
  }, []);

  const loading = isSending || isVerifying;

  const sendCode = async () => {
    setError(null);
    setSuccess(null);

    try {
      const response = await sendCodeMutation().unwrap();
      setExpiresAt(new Date(response.expiresAt));
      setStep('code');
      setSuccess(t('security.codeSent'));
    } catch (err: any) {
      const msg = String(err?.data?.message || err?.message || '');
      if (msg.toLowerCase().includes('already verified')) {
        onAlreadyVerified?.();
        return;
      }
      setError(err?.data?.message || t('security.sendCodeError'));
    }
  };

  const verifyCode = async () => {
    if (!code || code.length !== 6) {
      setError(t('security.enterCodeError'));
      return;
    }

    setError(null);

    try {
      await verifyCodeMutation({ code }).unwrap();
      setSuccess(t('security.phoneVerified'));
      if (verifiedTimeoutRef.current) clearTimeout(verifiedTimeoutRef.current);
      verifiedTimeoutRef.current = setTimeout(() => {
        onVerified?.();
      }, 1500);
    } catch (err: any) {
      const msg = String(err?.data?.message || err?.message || '');
      if (msg.toLowerCase().includes('already verified')) {
        onAlreadyVerified?.();
        return;
      }
      setError(err?.data?.message || t('security.invalidCode'));
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        {t('security.phoneVerification')}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {step === 'initial' && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('security.phoneVerificationDescription')}
          </Typography>
          <Button
            variant="contained"
            fullWidth
            onClick={sendCode}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : t('security.sendCode')}
          </Button>
        </Box>
      )}

      {step === 'code' && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('security.enterCodeDescription')}
          </Typography>
          {expiresAt && (
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
              {t('security.codeValidUntil')} {formatTimeOnly(expiresAt, getLocaleFromLanguage(i18n.language))}
            </Typography>
          )}
          <TextField
            fullWidth
            label={t('security.codeLabel')}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            sx={{ mb: 2 }}
            inputProps={{
              maxLength: 6,
              inputMode: 'numeric',
              pattern: '[0-9]*',
            }}
          />
          <Button
            variant="contained"
            fullWidth
            onClick={verifyCode}
            disabled={loading || code.length !== 6}
            sx={{ mb: 1 }}
          >
            {loading ? <CircularProgress size={24} /> : t('security.verify')}
          </Button>
          <Button
            variant="text"
            fullWidth
            onClick={sendCode}
            disabled={loading}
          >
            {t('security.resendCode')}
          </Button>
        </Box>
      )}
    </Box>
  );
};
