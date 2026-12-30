import { Trash2, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/contexts/language-context';
import { getErrorMessage } from '@/lib/error-message';
import { colors } from '@/theme';
import { Button, IconButton } from './button';
import { Text } from './text';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
};

// Children mount each time the dialog opens, so forms inside always start from their default values.
export function Dialog({ open, onClose, title, description, children }: DialogProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.container, { paddingTop: insets.top + 16 }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Close')}
          style={styles.backdrop}
          onPress={onClose}
        />
        <View style={[styles.card, { marginBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <View style={styles.header}>
              <Text size="2xl" weight="semibold" accessibilityRole="header">
                {title}
              </Text>
              {description ? <Text color={colors.mutedForeground}>{description}</Text> : null}
            </View>
            {children}
          </ScrollView>
          <IconButton
            icon={X}
            size={18}
            color={colors.mutedForeground}
            accessibilityLabel={t('Close')}
            onPress={onClose}
            style={styles.close}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type FormActionsProps = {
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  destructive?: boolean;
};

export function DialogActions({
  submitLabel,
  pendingLabel,
  pending,
  onSubmit,
  onCancel,
  destructive,
}: FormActionsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.actions}>
      <Button
        title={pending ? pendingLabel : submitLabel}
        icon={destructive ? Trash2 : undefined}
        variant={destructive ? 'destructive' : 'default'}
        loading={pending}
        onPress={onSubmit}
      />
      <Button title={t('Cancel')} variant="outline" disabled={pending} onPress={onCancel} />
    </View>
  );
}

type DeleteDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  mutation: { isPending: boolean; isError: boolean; error: unknown };
  errorFallback: string;
  onConfirm: () => void;
};

export function DeleteDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  mutation,
  errorFallback,
  onConfirm,
}: DeleteDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onClose} title={title} description={description}>
      {mutation.isError ? (
        <FormError message={getErrorMessage(mutation.error, t, errorFallback)} />
      ) : null}
      <DialogActions
        destructive
        submitLabel={confirmLabel}
        pendingLabel={t('Deleting…')}
        pending={mutation.isPending}
        onSubmit={onConfirm}
        onCancel={onClose}
      />
    </Dialog>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <Text weight="medium" color={colors.invalid} accessibilityRole="alert">
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 16 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  card: {
    width: '100%',
    maxWidth: 512,
    flexShrink: 1,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  content: { padding: 24, gap: 20 },
  header: { gap: 6, paddingRight: 32 },
  close: { position: 'absolute', top: 12, right: 12 },
  actions: { gap: 12, paddingTop: 4 },
});
