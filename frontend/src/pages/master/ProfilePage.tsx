import { Box, Button, Stack, Alert, Paper, Typography, Divider, Container } from '@mui/material';
import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import PersonIcon from '@mui/icons-material/Person';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import SaveIcon from '@mui/icons-material/Save';
import { useMastersMyProfileQuery, useMastersUpdateMyProfileMutation } from '@/features/masters/mastersApi';
import { useCategoriesListQuery } from '@/features/categories/categoriesApi';
import { useCitiesListQuery } from '@/features/cities/citiesApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { FormikSelect } from '@/components/ui/FormikSelect';
import { unwrapList } from '@/utils/unwrapList';
import { UnsavedChangesPrompt } from '@/hooks/useUnsavedChangesPrompt';

const schema = yup.object({
  firstName: yup.string().optional(),
  lastName: yup.string().optional(),
  description: yup.string().optional(),
  cityId: yup.string().optional(),
  categoryId: yup.string().optional(),
  experienceYears: yup.number().min(0).optional(),
});

export default function ProfilePage() {
  const { t } = useTranslation();
  const q = useMastersMyProfileQuery();
  const [update, upd] = useMastersUpdateMyProfileMutation();
  const categoriesQuery = useCategoriesListQuery({ isActive: true });
  const citiesQuery = useCitiesListQuery({ isActive: true });

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const profileData: any = q.data?.data ?? q.data;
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
    label: cat.name || cat.id,
  }));

  const cityOptions = cities.map((city: any) => ({
    value: city.id,
    label: city.name || city.id,
  }));

  const initial = {
    firstName: profileData?.firstName || '',
    lastName: profileData?.lastName || '',
    cityId: profileData?.cityId || '',
    categoryId: profileData?.categoryId || '',
    experienceYears: profileData?.experienceYears || '',
    description: profileData?.description || '',
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />
      
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {t('profile.profileDetails')}
          </Typography>
        </Box>

        {/* Content Section */}
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          {isLocked && (
            <Alert 
              severity="info" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                '& .MuiAlert-icon': {
                  alignItems: 'center',
                },
              }}
            >
              {t('profile.lockedMessageDays', { 
                days: Math.max(0, minDaysBetweenUpdates - (daysSinceUpdate || 0)),
                maxPerMonth: 2 
              })}
            </Alert>
          )}

          <Formik
            enableReinitialize
            initialValues={initial}
            validationSchema={schema}
            onSubmit={async (values) => {
              try {
                await update(values as any).unwrap();
                toast.success(t('profile.saved'));
                q.refetch();
              } catch (e: any) {
                toast.error(e?.data?.message || e?.message || t('profile.saveFailed'));
              }
            }}
          >
            {({ handleSubmit, dirty }) => (
              <>
                <UnsavedChangesPrompt when={dirty} message={t('unsaved.leaveConfirm', { defaultValue: 'Есть несохранённые изменения. Уйти со страницы?' })} />
                <form onSubmit={handleSubmit}>
                <Stack spacing={3.5}>
                  {/* Personal Information Section */}
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <PersonIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.8 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                        {t('profile.personalInfo', { defaultValue: 'Personal Information' })}
                      </Typography>
                    </Box>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <FormikTextField 
                          name="firstName" 
                          label={t('profile.firstName')} 
                          disabled={!!isLocked}
                          fullWidth
                        />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <FormikTextField 
                          name="lastName" 
                          label={t('profile.lastName')} 
                          disabled={!!isLocked}
                          fullWidth
                        />
                      </Box>
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  {/* Location & Category Section */}
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <LocationCityIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.8 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                        {t('profile.locationCategory', { defaultValue: 'Location & Category' })}
                      </Typography>
                    </Box>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <FormikSelect
                          name="cityId"
                          label={t('profile.city')}
                          options={cityOptions}
                          disabled={!!isLocked || !!citiesQuery.isLoading}
                          fullWidth
                        />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <FormikSelect
                          name="categoryId"
                          label={t('profile.category')}
                          options={categoryOptions}
                          disabled={!!isLocked || !!categoriesQuery.isLoading}
                          fullWidth
                        />
                      </Box>
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  {/* Experience Section */}
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <WorkIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.8 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                        {t('profile.experience', { defaultValue: 'Experience' })}
                      </Typography>
                    </Box>
                    <FormikTextField 
                      name="experienceYears" 
                      label={t('profile.experienceYears')} 
                      type="number"
                      disabled={!!isLocked}
                      fullWidth
                    />
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  {/* Description Section */}
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <DescriptionIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.8 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                        {t('profile.description', { defaultValue: 'Description' })}
                      </Typography>
                    </Box>
                    <FormikTextField 
                      name="description" 
                      label={t('profile.description')} 
                      multiline 
                      minRows={5}
                      fullWidth
                    />
                  </Box>

                  {/* Save Button */}
                  <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                    <Button 
                      type="submit" 
                      variant="contained" 
                      size="medium"
                      disabled={upd.isLoading}
                      startIcon={<SaveIcon />}
                      sx={{ 
                        minWidth: 140,
                        px: 4,
                        py: 1.25,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.9375rem',
                        boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                        '&:hover': {
                          boxShadow: '0 6px 16px rgba(25, 118, 210, 0.4)',
                        },
                      }}
                    >
                      {upd.isLoading ? t('common.saving', { defaultValue: 'Saving...' }) : t('common.save')}
                    </Button>
                  </Box>
                </Stack>
              </form>
              </>
            )}
          </Formik>
        </Box>
      </Paper>
    </Container>
  );
}
