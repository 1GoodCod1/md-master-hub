import { TextField, type TextFieldProps } from '@mui/material';
import { useField } from 'formik';

type Props = TextFieldProps & { name: string };

export function FormikTextField(props: Props) {
  const { name, ...rest } = props;
  const [field, meta] = useField(name);
  const showError = Boolean(meta.touched && meta.error);
  return (
    <TextField
      {...field}
      {...rest}
      error={showError}
      helperText={showError ? meta.error : rest.helperText}
      fullWidth={rest.fullWidth ?? true}
    />
  );
}
