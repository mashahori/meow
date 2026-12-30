import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import type { z } from 'zod';
import { AuthFooter, AuthScreen } from '@/components/auth-screen';
import { FormTextField } from '@/components/form-text-field';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/dialog';
import { useTranslation } from '@/contexts/language-context';
import { useAuth } from '@/hooks/use-auth';
import { createLoginSchema } from '@/lib/auth-schema';
import { getErrorMessage } from '@/lib/error-message';
import { colors, fonts } from '@/theme';

type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

export default function LoginScreen() {
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const [submitError, setSubmitError] = useState<unknown>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(createLoginSchema(t)),
    defaultValues: { email: '', password: '' },
  });
  // The root layout opens the app as soon as the user is set.
  const onSubmit = handleSubmit(async (credentials) => {
    setSubmitError(null);
    try {
      await signIn(credentials);
    } catch (error) {
      setSubmitError(error);
    }
  });

  return (
    <AuthScreen eyebrow={t('Welcome back')} title={t('Sign in to your workspace')}>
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
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={() => void onSubmit()}
      />
      <Link href="/forgot-password" style={styles.forgotPassword}>
        {t('Forgot password?')}
      </Link>
      {submitError ? <FormError message={getErrorMessage(submitError, t)} /> : null}
      <Button
        title={t(isSubmitting ? 'Signing in…' : 'Sign in')}
        loading={isSubmitting}
        onPress={() => void onSubmit()}
      />
      <AuthFooter
        question={t("Don't have an account?")}
        action={t('Create one')}
        href="/register"
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  forgotPassword: {
    alignSelf: 'flex-end',
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
  },
});
