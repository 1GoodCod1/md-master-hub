import { useState, useRef, useEffect } from 'react';
import {
  Stack,
  Button,
  Alert,
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useChangePasswordMutation } from '@/features/security/securityApi';
import { FormikTextField } from '@/components/ui/FormikTextField';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import IconButton from '@mui/material/IconButton';

export const ChangePasswordForm: React.FC = () => {
  const { t } = useTranslation();
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const schema = Yup.object({
    currentPassword: Yup.string()
      .required(t('security.currentPasswordRequired')),
    newPassword: Yup.string()
      .min(6, t('security.passwordMinLength'))
      .required(t('security.newPasswordRequired')),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('newPassword')], t('security.passwordsMustMatch'))
      .required(t('security.confirmPasswordRequired')),
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    };
  }, []);

  return (
    <Formik
      initialValues={{
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }}
      validationSchema={schema}
      onSubmit={async (values, { resetForm, setSubmitting }) => {
        try {
          await changePassword({
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          }).unwrap();
          
          toast.success(t('security.passwordChanged'));
          setSuccess(true);
          resetForm();
          if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
          successTimeoutRef.current = setTimeout(() => setSuccess(false), 5000);
        } catch (error: any) {
          toast.error(
            error?.data?.message || 
            error?.message || 
            t('security.passwordChangeError')
          );
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ handleSubmit, isSubmitting }) => (
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {success && (
              <Alert severity="success" onClose={() => setSuccess(false)}>
                {t('security.passwordChanged')}
              </Alert>
            )}

            <FormikTextField
              name="currentPassword"
              label={t('security.currentPassword')}
              type={showCurrentPassword ? 'text' : 'password'}
              fullWidth
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    edge="end"
                    size="small"
                  >
                    {showCurrentPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                ),
              }}
            />

            <FormikTextField
              name="newPassword"
              label={t('security.newPassword')}
              type={showNewPassword ? 'text' : 'password'}
              fullWidth
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    edge="end"
                    size="small"
                  >
                    {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                ),
              }}
            />

            <FormikTextField
              name="confirmPassword"
              label={t('security.confirmPassword')}
              type={showConfirmPassword ? 'text' : 'password'}
              fullWidth
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                    size="small"
                  >
                    {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting || isLoading}
              startIcon={<LockIcon />}
              sx={{ mt: 1 }}
            >
              {isSubmitting || isLoading
                ? t('security.changing')
                : t('security.changePassword')
              }
            </Button>
          </Stack>
        </form>
      )}
    </Formik>
  );
};
