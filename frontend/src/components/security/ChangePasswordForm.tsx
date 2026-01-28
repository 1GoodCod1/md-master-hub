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

const schema = Yup.object({
  currentPassword: Yup.string()
    .required('Current password is required'),
  newPassword: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
    .required('Please confirm your password'),
});

export const ChangePasswordForm: React.FC = () => {
  const { t } = useTranslation();
  const [changePassword, { isLoading }] = useChangePasswordMutation();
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
          
          toast.success(t('security.passwordChanged', { defaultValue: 'Password changed successfully' }));
          setSuccess(true);
          resetForm();
          if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
          successTimeoutRef.current = setTimeout(() => setSuccess(false), 5000);
        } catch (error: any) {
          toast.error(
            error?.data?.message || 
            error?.message || 
            t('security.passwordChangeError', { defaultValue: 'Failed to change password' })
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
                {t('security.passwordChanged', { defaultValue: 'Password changed successfully' })}
              </Alert>
            )}

            <FormikTextField
              name="currentPassword"
              label={t('security.currentPassword', { defaultValue: 'Current Password' })}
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
              label={t('security.newPassword', { defaultValue: 'New Password' })}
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
              label={t('security.confirmPassword', { defaultValue: 'Confirm New Password' })}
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
                ? t('security.changing', { defaultValue: 'Changing...' })
                : t('security.changePassword', { defaultValue: 'Change Password' })
              }
            </Button>
          </Stack>
        </form>
      )}
    </Formik>
  );
};
