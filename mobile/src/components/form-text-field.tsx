import type { LucideIcon } from 'lucide-react-native';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { Field } from './ui/field';
import { Input, PasswordInput } from './ui/input';

type FormTextFieldProps<T extends FieldValues> = Omit<TextInputProps, 'style'> & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  icon?: LucideIcon;
  password?: boolean;
};

export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  password,
  ...props
}: FormTextFieldProps<T>) {
  const InputComponent = password ? PasswordInput : Input;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field label={label} error={fieldState.error?.message}>
          <InputComponent
            accessibilityLabel={label}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
            {...props}
          />
        </Field>
      )}
    />
  );
}
