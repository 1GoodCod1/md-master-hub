import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, Switch, FormControlLabel } from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { FormikTextField } from '@/components/ui/FormikTextField';
import type { CreateCategoryDto } from '@/types';

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  slug: Yup.string().trim().required('Required'),
  description: Yup.string().optional(),
  icon: Yup.string().optional(),
  sortOrder: Yup.number().nullable().transform((v, o) => (o === '' ? null : v)).optional(),
  isActive: Yup.boolean().optional(),
});

interface CategoryUpsertDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CreateCategoryDto & { sortOrder?: number | null };
  onClose: () => void;
  onSubmit: (values: CreateCategoryDto) => Promise<void>;
}

export default function CategoryUpsertDialog({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
}: CategoryUpsertDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>
        {mode === 'create' ? 'Create category' : 'Edit category'}
      </DialogTitle>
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
                <FormikTextField label="Name" name="name" placeholder="Plumber" />
                <FormikTextField label="Slug" name="slug" placeholder="plumber" />
                <FormikTextField
                  label="Description"
                  name="description"
                  placeholder="Optional description..."
                  multiline
                  minRows={3}
                />
                <FormikTextField label="Icon" name="icon" placeholder="Optional icon url/name" />
                <FormikTextField label="Sort order" name="sortOrder" type="number" />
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
