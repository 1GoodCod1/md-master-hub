import { FormikTextField } from '@/components/ui/FormikTextField';
import { FormikSelect } from '@/components/ui/FormikSelect';
import { FormikTextarea } from '@/components/ui/FormikTextarea';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';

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
    <div className="flex flex-col gap-6">
      <FormikTextField
        name="email"
        label={t('auth.register.email')}
        type="email"
        autoComplete="email"
        fullWidth
      />
      <FormikTextField
        name="phone"
        label={t('auth.register.phone')}
        autoComplete="tel"
        fullWidth
      />
      <FormikTextField
        name="password"
        label={t('auth.register.password')}
        type="password"
        autoComplete="new-password"
        fullWidth
      />
      <div className="flex flex-col gap-4 sm:flex-row">
        <FormikTextField
          name="firstName"
          label={t('auth.register.firstName')}
          fullWidth
        />
        <FormikTextField
          name="lastName"
          label={t('auth.register.lastName')}
          fullWidth
        />
      </div>

      {!isClient && (
        <>
          <div className="flex flex-col gap-4 sm:flex-row">
            <FormikSelect
              name="city"
              label={t('auth.register.city')}
              placeholder={t('auth.register.notSelected')}
              options={[
                { value: '', label: t('auth.register.notSelected') },
                ...cities.map((c) => ({ value: getCityValue(c), label: getCityLabel(c) })),
              ]}
              disabled={optionsLoading || cities.length === 0}
              fullWidth
            />
            <FormikSelect
              name="category"
              label={t('auth.register.category')}
              placeholder={t('auth.register.notSelected')}
              options={[
                { value: '', label: t('auth.register.notSelected') },
                ...categories.map((c) => ({ value: getCategoryValue(c), label: getCategoryLabel(c) })),
              ]}
              disabled={optionsLoading || categories.length === 0}
              fullWidth
            />
          </div>
          <FormikTextarea
            name="description"
            label={t('auth.register.description')}
            rows={4}
            className="w-full"
          />
        </>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full py-6 text-base font-semibold rounded-lg shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-700 dark:text-white dark:hover:bg-amber-600"
      >
        {isSubmitting ? t('auth.register.creating') : t('auth.register.submit')}
      </Button>

      <div className="mt-6 flex flex-col items-center gap-3 border-t border-amber-200/40 dark:border-white/[0.08] pt-6">
        <p className="text-sm text-muted-foreground">
          {t('auth.register.haveAccount')}
        </p>
        <RouterLink
          to="/login"
          className="inline-flex items-center justify-center rounded-lg h-11 px-5 py-2 text-sm font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-700 dark:text-white dark:hover:bg-amber-600"
        >
          {t('auth.login.title')}
        </RouterLink>
      </div>
    </div>
  );
}
