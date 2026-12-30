import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { AuthScreen } from '@/components/auth-screen';
import { FormTextField } from '@/components/form-text-field';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { useTranslation } from '@/contexts/language-context';
import { requestPasswordReset } from '@/lib/auth-api';
import { createEmailSchema } from '@/lib/auth-schema';
import { getErrorMessage } from '@/lib/error-message';
import { colors } from '@/theme';

type EmailValues = z.infer<ReturnType<typeof createEmailSchema>>;

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [isComplete, setIsComplete] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<EmailValues>({
    resolver: zodResolver(createEmailSchema(t)),
    defaultValues: { email: '' },
  });
  const onSubmit = handleSubmit(async ({ email }) => {
    setSubmitError(null);
    try {
      await requestPasswordReset(email);
      setIsComplete(true);
    } catch (error) {
      setSubmitError(error);
    }
  });

  return (
    <AuthScreen
      eyebrow={t('Password recovery')}
      title={t('Forgot your password?')}
      description={
        isComplete
          ? undefined
          : t('Enter your account email and we will send you a password reset link.')
      }
    >
      {isComplete ? (
        <>
          <Text color={colors.mutedForeground} accessibilityLiveRegion="polite">
            {t('If an account with that email exists, a password reset link has been sent.')}
          </Text>
          <Text color={colors.mutedForeground}>
            {t('Open the link from the email in a browser, set a new password and sign in here.')}
          </Text>
        </>
      ) : (
        <>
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
            returnKeyType="send"
            onSubmitEditing={() => void onSubmit()}
          />
          {submitError ? <FormError message={getErrorMessage(submitError, t)} /> : null}
          <Button
            title={t(isSubmitting ? 'Please wait…' : 'Send reset link')}
            loading={isSubmitting}
            onPress={() => void onSubmit()}
          />
        </>
      )}
      <Button
        title={t('Back to sign in')}
        variant="outline"
        onPress={() => router.dismissTo('/login')}
      />
    </AuthScreen>
  );
}
