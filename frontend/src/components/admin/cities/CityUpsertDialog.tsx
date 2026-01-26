import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, Switch, FormControlLabel } from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { FormikTextField } from '@/components/ui/FormikTextField';
import type { CreateCityDto } from '@/types';

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  slug: Yup.string().trim().required('Required'),
  isActive: Yup.boolean().optional(),
});

interface CityUpsertDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CreateCityDto;
  onClose: () => void;
  onSubmit: (values: CreateCityDto) => Promise<void>;
}

export default function CityUpsertDialog({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
}: CityUpsertDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>{mode === 'create' ? 'Create city' : 'Edit city'}</DialogTitle>
      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={Schema}
        onSubmit={async (values, helpers) => {
          try {
            await onSubmit(values);
            helpers.setSubmitting(false);
            onClose();
          } catch {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, isSubmitting, submitForm, setFieldValue }) => (
          <>
            <DialogContent sx={{ pt: 2 }}>
              <Stack gap={2}>
                <FormikTextField label="Name" name="name" placeholder="Chișinău" />
                <FormikTextField label="Slug" name="slug" placeholder="chisinau" />
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(values.isActive)}
                      onChange={(e) => setFieldValue('isActive', e.target.checked)}
                    />
                  }
                  label="Active"
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={submitForm} variant="contained" disabled={isSubmitting}>
                {mode === 'create' ? 'Create' : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
}
