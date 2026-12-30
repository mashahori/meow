import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { AuthFooter, AuthScreen } from '@/components/auth-screen';
import { FormTextField } from '@/components/form-text-field';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/dialog';
import { useTranslation } from '@/contexts/language-context';
import { useAuth } from '@/hooks/use-auth';
import { createRegisterSchema } from '@/lib/auth-schema';
import { getErrorMessage } from '@/lib/error-message';

type RegisterValues = z.infer<ReturnType<typeof createRegisterSchema>>;

export default function RegisterScreen() {
  const { t } = useTranslation();
  const { signUp } = useAuth();
  const [submitError, setSubmitError] = useState<unknown>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(createRegisterSchema(t)),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });
  const onSubmit = handleSubmit(async ({ email, password }) => {
    setSubmitError(null);
    try {
      await signUp({ email, password });
    } catch (error) {
      setSubmitError(error);
    }
  });

  return (
    <AuthScreen eyebrow={t('Get started')} title={t('Create your account')}>
      <FormTextField
        control={control}
        name="email"
        label={t('Email address')}
        icon={Mail}
        placeholder="you@example.com"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FormTextField
        control={control}
        name="password"
        label={t('Password')}
        password
        autoComplete="new-password"
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        label={t('Confirm password')}
        password
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={() => void onSubmit()}
      />
      {submitError ? <FormError message={getErrorMessage(submitError, t)} /> : null}
      <Button
        title={t(isSubmitting ? 'Creating account…' : 'Create account')}
        loading={isSubmitting}
        onPress={() => void onSubmit()}
      />
      <AuthFooter question={t('Already have an account?')} action={t('Sign in')} href="/login" />
    </AuthScreen>
  );
}
