import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  MenuItem,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { FormikTextField } from '@/components/ui/FormikTextField';
import type { CreateTariffDto } from '@/features/tariffs/tariffsApi';

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  type: Yup.string().oneOf(['BASIC', 'VIP', 'PREMIUM']).required('Required'),
  price: Yup.string().trim().required('Required'),
  amount: Yup.number().positive().required('Required'),
  days: Yup.number().positive().optional(),
  stripePriceId: Yup.string().optional(),
  description: Yup.string().optional(),
  features: Yup.array().of(Yup.string()).min(1, 'At least one feature required').required('Required'),
  isActive: Yup.boolean().optional(),
  sortOrder: Yup.number().nullable().transform((v, o) => (o === '' ? null : v)).optional(),
});

interface UpsertDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CreateTariffDto & { sortOrder?: number | null; features?: string[] };
  onClose: () => void;
  onSubmit: (values: CreateTariffDto) => Promise<void>;
}

export default function UpsertDialog({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
}: UpsertDialogProps) {
  const [featuresText, setFeaturesText] = React.useState(
    initial.features?.join('\n') || ''
  );

  React.useEffect(() => {
    setFeaturesText(initial.features?.join('\n') || '');
  }, [initial.features]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 800 }}>
        {mode === 'create' ? 'Create tariff' : 'Edit tariff'}
      </DialogTitle>
      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={Schema}
        onSubmit={async (values, helpers) => {
          try {
            const features = featuresText.split('\n').filter((f) => f.trim());
            await onSubmit({ ...values, features });
            helpers.setSubmitting(false);
            onClose();
          } catch {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, isSubmitting, submitForm, setFieldValue, errors, touched }) => (
          <>
            <DialogContent sx={{ pt: 2 }}>
              <Stack gap={2}>
                <FormikTextField label="Name" name="name" placeholder="VIP Plan" />
                <FormikTextField
                  label="Type"
                  name="type"
                  select
                  fullWidth
                >
                  <MenuItem value="BASIC">BASIC</MenuItem>
                  <MenuItem value="VIP">VIP</MenuItem>
                  <MenuItem value="PREMIUM">PREMIUM</MenuItem>
                </FormikTextField>
                <FormikTextField label="Price (display)" name="price" placeholder="199 MDL / month" />
                <FormikTextField label="Amount (numeric)" name="amount" type="number" placeholder="199" />
                <FormikTextField label="Days" name="days" type="number" placeholder="30" />
                <FormikTextField label="Stripe Price ID" name="stripePriceId" placeholder="price_xxx" />
                <FormikTextField
                  label="Description"
                  name="description"
                  placeholder="Optional description..."
                  multiline
                  minRows={2}
                />
                <FormikTextField
                  label="Features (one per line)"
                  name="features"
                  multiline
                  minRows={5}
                  value={featuresText}
                  onChange={(e) => {
                    setFeaturesText(e.target.value);
                    const features = e.target.value.split('\n').filter((f) => f.trim());
                    setFieldValue('features', features);
                  }}
                  error={touched.features && Boolean(errors.features)}
                  helperText={touched.features && errors.features ? String(errors.features) : 'Enter one feature per line'}
                />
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
