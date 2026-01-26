import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import * as yup from 'yup';
import { FormikHelpers } from 'formik';
import { useResetPasswordMutation } from '@/features/auth/authApi';

export interface ResetPasswordFormValues {
  password: string;
  confirmPassword: string;
}

export function useResetPasswordForm(token: string) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [resetPassword, resetPasswordState] = useResetPasswordMutation();

  const validationSchema = useMemo(
    () =>
      yup.object({
        password: yup
          .string()
          .min(6, t('auth.login.minPassword'))
          .required(t('auth.login.passwordRequired')),
        confirmPassword: yup
          .string()
          .oneOf(
            [yup.ref('password')],
            t('auth.resetPassword.passwordsMustMatch', { defaultValue: 'Passwords must match' })
          )
          .required(
            t('auth.resetPassword.confirmPasswordRequired', {
              defaultValue: 'Please confirm your password',
            })
          ),
      }),
    [t]
  );

  const initialValues = useMemo<ResetPasswordFormValues>(
    () => ({
      password: '',
      confirmPassword: '',
    }),
    []
  );

  const handleSubmit = async (
    values: ResetPasswordFormValues,
    helpers: FormikHelpers<ResetPasswordFormValues>
  ) => {
    try {
      await resetPassword({ token, password: values.password }).unwrap();
      toast.success(
        t('auth.resetPassword.success', { defaultValue: 'Password has been reset successfully' })
      );
      navigate('/login');
    } catch (e: any) {
      toast.error(
        e?.data?.message ||
          e?.message ||
          t('auth.resetPassword.error', { defaultValue: 'Failed to reset password' })
      );
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return {
    initialValues,
    validationSchema,
    onSubmit: handleSubmit,
    isSubmitting: resetPasswordState.isLoading,
  };
}
