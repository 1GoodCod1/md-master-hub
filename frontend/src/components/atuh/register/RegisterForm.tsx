import { Stack, Button, MenuItem } from '@mui/material';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

interface RegisterFormProps {
  isClient: boolean;
  isSubmitting: boolean;
  optionsLoading: boolean;
  cities: Array<{ id?: string; slug?: string; name: string }>;
  categories: Array<{ id?: string; slug?: string; name: string }>;
}

export default function RegisterForm({
  isClient,
  isSubmitting,
  optionsLoading,
  cities,
  categories,
}: RegisterFormProps) {
  const { t } = useTranslation();

  return (
    <Stack spacing={3} component="form" noValidate>
      <FormikTextField name="email" label={t('Email')} type="email" autoComplete="email" fullWidth />
      <FormikTextField name="phone" label={t('Phone')} autoComplete="tel" fullWidth />
      <FormikTextField
        name="password"
        label={t('Password')}
        type="password"
        autoComplete="new-password"
        fullWidth
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <FormikTextField name="firstName" label={t('First Name')} fullWidth />
        <FormikTextField name="lastName" label={t('Last Name')} fullWidth />
      </Stack>

      {!isClient && (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormikTextField
              name="city"
              label={t('City')}
              select
              disabled={optionsLoading || cities.length === 0}
              fullWidth
            >
              <MenuItem value="">— Не выбрано —</MenuItem>
              {cities.map((c) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={c.id ?? c.slug ?? c.name}>
                  {c.name}
                </MenuItem>
              ))}
            </FormikTextField>

            <FormikTextField
              name="category"
              label={t('Category')}
              select
              disabled={optionsLoading || categories.length === 0}
              fullWidth
            >
              <MenuItem value="">— Не выбрано —</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={c.id ?? c.slug ?? c.name}>
                  {c.name}
                </MenuItem>
              ))}
            </FormikTextField>
          </Stack>

          <FormikTextField
            name="description"
            label={t('Description')}
            multiline
            minRows={4}
            fullWidth
          />
        </>
      )}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
        sx={{ py: 1.6, fontSize: '1.05rem', fontWeight: 600 }}
      >
        {isSubmitting ? t('creating') : t('Submit')}
      </Button>

      <Stack alignItems="center" mt={4} spacing={1.5}>
        <div style={{ color: 'text.secondary' }}>
          {t('Already have an account?')}?
        </div>
        <Button
          component={RouterLink}
          to="/login"
          variant="outlined"
          color="inherit"
          sx={{ px: 5, textTransform: 'none' }}
        >
          {t('Login')}
        </Button>
      </Stack>
    </Stack>
  );
}