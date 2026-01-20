import { FormControl, FormHelperText, InputLabel, MenuItem, Select, type SelectProps } from '@mui/material';
import { useField } from 'formik';

type Props = SelectProps & { 
  name: string;
  options: Array<{ value: string; label: string }>;
};

export function FormikSelect(props: Props) {
  const { name, options, label, ...rest } = props;
  const [field, meta] = useField(name);
  const showError = Boolean(meta.touched && meta.error);
  
  return (
    <FormControl fullWidth={rest.fullWidth ?? true} error={showError}>
      {label && <InputLabel>{label}</InputLabel>}
      <Select
        {...field}
        {...rest}
        label={label}
        value={field.value || ''}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      {showError && <FormHelperText>{meta.error}</FormHelperText>}
    </FormControl>
  );
}
