import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { User, MapPin, Briefcase, FileText, Save, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useMastersMyProfileQuery, useMastersUpdateMyProfileMutation } from '@/features/masters/mastersApi';
import { useCategoriesListQuery } from '@/features/categories/categoriesApi';
import { useCitiesListQuery } from '@/features/cities/citiesApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { FormikSelect } from '@/components/ui/FormikSelect';
import { FormikTextarea } from '@/components/ui/FormikTextarea';
import { unwrapList } from '@/utils/data';
import { getTranslatedCityName, getTranslatedCategoryName } from '@/utils/translateCityCategory';
import { UnsavedChangesPrompt } from '@/hooks/useUnsavedChangesPrompt';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

const schema = yup.object({
  firstName: yup.string().optional(),
  lastName: yup.string().optional(),
  description: yup.string().optional(),
  cityId: yup.string().optional(),
  categoryId: yup.string().optional(),
  experienceYears: yup.number().min(0).optional(),
  services: yup
    .array()
    .of(
      yup.object({
        title: yup.string().trim().max(120).required(),
        priceType: yup.mixed<'FIXED' | 'NEGOTIABLE'>().oneOf(['FIXED', 'NEGOTIABLE']).required(),
        price: yup
          .number()
          .transform((value, originalValue) => (originalValue === '' ? undefined : value))
          .when('priceType', {
            is: 'FIXED',
            then: (s) => s.min(0).required(),
            otherwise: (s) => s.optional(),
          }),
        currency: yup
          .mixed<'MDL' | 'EUR' | 'USD'>()
          .oneOf(['MDL', 'EUR', 'USD'])
          .when('priceType', {
            is: 'FIXED',
            then: (s) => s.required(),
            otherwise: (s) => s.optional(),
          }),
      }),
    )
    .optional(),
});

export default function ProfilePage() {
  const { t } = useTranslation();
  const q = useMastersMyProfileQuery();
  const [update, upd] = useMastersUpdateMyProfileMutation();
  const categoriesQuery = useCategoriesListQuery({ isActive: true });
  const citiesQuery = useCitiesListQuery({ isActive: true });

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const rawProfile = q.data as unknown;
  const profileData: any =
    rawProfile && typeof rawProfile === 'object' && 'data' in rawProfile
      ? (rawProfile as { data?: unknown }).data
      : rawProfile;
  const profileLastEditedAt = profileData?.profileLastEditedAt;
  
  const now = new Date();
  const lastEditedDate = profileLastEditedAt ? new Date(profileLastEditedAt) : null;
  const wasEdited = lastEditedDate !== null;
  
  const daysSinceUpdate = lastEditedDate
    ? Math.floor((now.getTime() - lastEditedDate.getTime()) / (1000 * 60 * 60 * 24))
    : null;
  
  const minDaysBetweenUpdates = 15;

  const isLocked = wasEdited 
    && daysSinceUpdate !== null 
    && daysSinceUpdate >= 0 
    && daysSinceUpdate < minDaysBetweenUpdates;

  const categories = unwrapList(categoriesQuery.data);
  const cities = unwrapList(citiesQuery.data);

  const categoryOptions = categories.map((cat: any) => ({
    value: cat.id,
    label: getTranslatedCategoryName(t, cat) || cat.name || cat.id,
  }));

  const cityOptions = cities.map((city: any) => ({
    value: city.id,
    label: getTranslatedCityName(t, city) || city.name || city.id,
  }));

  const initial = {
    firstName: profileData?.user?.firstName || '',
    lastName: profileData?.user?.lastName || '',
    cityId: profileData?.cityId || '',
    categoryId: profileData?.categoryId || '',
    experienceYears: profileData?.experienceYears || '',
    description: profileData?.description || '',
    services: Array.isArray(profileData?.services)
      ? profileData.services.map((s: any) => ({
          title: typeof s?.title === 'string' ? s.title : '',
          priceType: s?.priceType === 'FIXED' ? 'FIXED' : 'NEGOTIABLE',
          price: s?.price ?? '',
          currency: s?.currency === 'EUR' || s?.currency === 'USD' || s?.currency === 'MDL' ? s.currency : 'MDL',
        }))
      : [],
  };

  const priceTypeOptions = [
    { value: 'NEGOTIABLE', label: t('profile.services.priceNegotiable') },
    { value: 'FIXED', label: t('profile.services.priceFixed') },
  ];

  const currencyOptions = [
    { value: 'MDL', label: 'MDL' },
    { value: 'EUR', label: 'EUR' },
    { value: 'USD', label: 'USD' },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:py-8">
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <Card className="overflow-hidden border-border dark:border-white/[0.08] shadow-sm">
        <div className="border-b border-border dark:border-white/[0.08] bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-foreground">{t('profile.profileDetails')}</h2>
        </div>
        <CardContent className="px-4 py-6 sm:px-6">
          {isLocked && (
            <Alert className="mb-6 rounded-lg">
              <AlertDescription>
                {t('profile.lockedMessageDays', {
                  days: Math.max(0, minDaysBetweenUpdates - (daysSinceUpdate ?? 0)),
                  maxPerMonth: 2,
                })}
              </AlertDescription>
            </Alert>
          )}

          <Formik
            enableReinitialize
            initialValues={initial}
            validationSchema={schema}
            onSubmit={async (values) => {
              try {
                const payload = {
                  ...values,
                  experienceYears:
                    values.experienceYears === '' || values.experienceYears === null
                      ? undefined
                      : Number(values.experienceYears),
                  services: Array.isArray(values.services)
                    ? values.services.map((s: any) => ({
                        title: s?.title,
                        priceType: s?.priceType,
                        price:
                          s?.priceType === 'FIXED' && s?.price !== '' && s?.price !== null && s?.price !== undefined
                            ? Number(s.price)
                            : undefined,
                        currency: s?.priceType === 'FIXED' ? s?.currency : undefined,
                      }))
                    : undefined,
                };
                await update(payload as {
                  firstName?: string;
                  lastName?: string;
                  description?: string;
                  cityId?: string;
                  categoryId?: string;
                  experienceYears?: number;
                  services?: Array<{
                    title: string;
                    priceType: 'FIXED' | 'NEGOTIABLE';
                    price?: number;
                    currency?: 'MDL' | 'EUR' | 'USD';
                  }>;
                }).unwrap();
                toast.success(t('profile.saved'));
                q.refetch();
              } catch (e: unknown) {
                const msg = e && typeof e === 'object' && 'data' in e && (e as { data?: { message?: string } }).data?.message;
                toast.error((msg as string) || (e instanceof Error ? e.message : t('profile.saveFailed')));
              }
            }}
          >
            {({ handleSubmit, dirty, values, setFieldValue }) => (
              <>
                <UnsavedChangesPrompt when={dirty} message={t('unsaved.leaveConfirm')} />
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <User className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t('profile.personalInfo')}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormikTextField name="firstName" label={t('profile.firstName')} disabled={!!isLocked} fullWidth />
                      <FormikTextField name="lastName" label={t('profile.lastName')} disabled={!!isLocked} fullWidth />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <MapPin className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t('profile.locationCategory')}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormikSelect
                        name="cityId"
                        label={t('profile.city')}
                        options={cityOptions}
                        disabled={!!isLocked || !!citiesQuery.isLoading}
                        fullWidth
                      />
                      <FormikSelect
                        name="categoryId"
                        label={t('profile.category')}
                        options={categoryOptions}
                        disabled={!!isLocked || !!categoriesQuery.isLoading}
                        fullWidth
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <Briefcase className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t('profile.experience')}
                      </span>
                    </div>
                    <FormikTextField
                      name="experienceYears"
                      label={t('profile.experienceYears')}
                      type="number"
                      disabled={!!isLocked}
                      fullWidth
                    />
                  </div>

                  <Separator />

                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <FileText className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t('profile.description')}
                      </span>
                    </div>
                    <FormikTextarea name="description" label={t('profile.description')} rows={5} className="w-full" />
                  </div>

                  <Separator />

                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ListChecks className="size-5 text-amber-600 dark:text-amber-500 opacity-80" />
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {t('profile.services.title')}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!!isLocked}
                        className="gap-2"
                        onClick={() => {
                          const next = Array.isArray(values.services) ? [...values.services] : [];
                          next.push({ title: '', priceType: 'NEGOTIABLE', price: '', currency: 'MDL' });
                          setFieldValue('services', next);
                        }}
                      >
                        <Plus className="size-4" />
                        {t('profile.services.add')}
                      </Button>
                    </div>

                    {!Array.isArray(values.services) || values.services.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{t('profile.services.empty')}</p>
                    ) : (
                      <div className="space-y-4">
                        {values.services.map((service: any, idx: number) => {
                          const isFixed = service?.priceType === 'FIXED';
                          return (
                            <div
                              key={idx}
                              className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-4"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-semibold">
                                  {t('profile.services.item')} #{idx + 1}
                                </p>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={!!isLocked}
                                  onClick={() => {
                                    const next = values.services.filter((_: any, i: number) => i !== idx);
                                    setFieldValue('services', next);
                                  }}
                                  className="text-destructive hover:text-destructive"
                                  aria-label={t('profile.services.remove')}
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              </div>

                              <FormikTextField
                                name={`services.${idx}.title`}
                                label={t('profile.services.serviceName')}
                                disabled={!!isLocked}
                                fullWidth
                              />

                              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormikSelect
                                  name={`services.${idx}.priceType`}
                                  label={t('profile.services.priceType')}
                                  options={priceTypeOptions}
                                  disabled={!!isLocked}
                                  fullWidth
                                />
                                <FormikTextField
                                  name={`services.${idx}.price`}
                                  label={t('profile.services.price')}
                                  type="number"
                                  disabled={!!isLocked || !isFixed}
                                  fullWidth
                                />
                              </div>

                              <FormikSelect
                                name={`services.${idx}.currency`}
                                label={t('profile.services.currency')}
                                options={currencyOptions}
                                disabled={!!isLocked || !isFixed}
                                fullWidth
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center pt-2">
                    <Button
                      type="submit"
                      disabled={upd.isLoading}
                      className="min-w-[140px] border-0 font-semibold bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:text-white dark:hover:bg-amber-600"
                    >
                      <Save className="mr-2 size-4" />
                      {upd.isLoading ? t('common.saving') : t('common.save')}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
}
