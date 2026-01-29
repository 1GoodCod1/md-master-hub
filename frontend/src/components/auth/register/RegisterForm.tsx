import { Stack, Button, MenuItem } from '@mui/material';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

interface CityOption {
  id?: string;
  slug?: string;
  name: string;
  value?: string;
}
interface CategoryOption {
  id?: string;
  slug?: string;
  name: string;
  value?: string;
}
interface RegisterFormProps {
  isClient: boolean;
  isSubmitting: boolean;
  optionsLoading: boolean;
  cities: CityOption[];
  categories: CategoryOption[];
}

export default function RegisterForm({
  isClient,
  isSubmitting,
  optionsLoading,
  cities,
  categories,
}: RegisterFormProps) {
  const { t } = useTranslation();

  const getCityLabel = (c: CityOption) => {
    const slug = c.slug ?? c.value;
    if (slug && t(`auth.register.cityNames.${slug}`) !== `auth.register.cityNames.${slug}`) {
      return t(`auth.register.cityNames.${slug}`);
    }
    return c.name;
  };
  const getCategoryLabel = (c: CategoryOption) => {
    const slug = c.slug ?? c.value;
    if (slug && t(`auth.register.categoryNames.${slug}`) !== `auth.register.categoryNames.${slug}`) {
      return t(`auth.register.categoryNames.${slug}`);
    }
    return c.name;
  };
  const getCityValue = (c: CityOption) => c.value ?? c.slug ?? c.id ?? c.name;
  const getCategoryValue = (c: CategoryOption) => c.value ?? c.slug ?? c.id ?? c.name;

  return (
    <Stack spacing={3}>
      <FormikTextField name="email" label={t('auth.register.email')} type="email" autoComplete="email" fullWidth />
      <FormikTextField name="phone" label={t('auth.register.phone')} autoComplete="tel" fullWidth />
      <FormikTextField
        name="password"
        label={t('auth.register.password')}
        type="password"
        autoComplete="new-password"
        fullWidth
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <FormikTextField name="firstName" label={t('auth.register.firstName')} fullWidth />
        <FormikTextField name="lastName" label={t('auth.register.lastName')} fullWidth />
      </Stack>

      {!isClient && (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormikTextField
              name="city"
              label={t('auth.register.city')}
              select
              disabled={optionsLoading || cities.length === 0}
              fullWidth
            >
              <MenuItem value="">{t('auth.register.notSelected')}</MenuItem>
              {cities.map((c) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={getCityValue(c)}>
                  {getCityLabel(c)}
                </MenuItem>
              ))}
            </FormikTextField>

            <FormikTextField
              name="category"
              label={t('auth.register.category')}
              select
              disabled={optionsLoading || categories.length === 0}
              fullWidth
            >
              <MenuItem value="">{t('auth.register.notSelected')}</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id ?? c.slug ?? c.name} value={getCategoryValue(c)}>
                  {getCategoryLabel(c)}
                </MenuItem>
              ))}
            </FormikTextField>
          </Stack>

          <FormikTextField
            name="description"
            label={t('auth.register.description')}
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
        {isSubmitting ? t('auth.register.creating') : t('auth.register.submit')}
      </Button>

      <Stack alignItems="center" mt={4} spacing={1.5}>
        <div style={{ color: 'text.secondary' }}>
          {t('auth.register.haveAccount')}
        </div>
        <Button
          component={RouterLink}
          to="/login"
          variant="outlined"
          color="inherit"
          sx={{ px: 5, textTransform: 'none' }}
        >
          {t('auth.login.title')}
        </Button>
      </Stack>
    </Stack>
  );
}