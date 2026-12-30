import { Ellipsis, type LucideIcon } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import { colors } from '@/theme';
import { BottomSheet } from './bottom-sheet';
import { IconButton } from './button';
import { Text } from './text';

export type MenuAction = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
};

export function ActionMenu({ name, actions }: { name: string; actions: MenuAction[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);

  const runPendingAction = () => {
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  };

  const select = (action: MenuAction) => {
    pendingAction.current = action.onSelect;
    setOpen(false);
    // iOS cannot present a dialog until the menu has been dismissed, so there it runs in onDismiss.
    if (Platform.OS !== 'ios') runPendingAction();
  };

  return (
    <>
      <IconButton
        icon={Ellipsis}
        accessibilityLabel={`${t('Actions for')} ${name}`}
        onPress={() => setOpen(true)}
      />
      <BottomSheet
        open={open}
        title={name}
        onClose={() => setOpen(false)}
        onDismiss={runPendingAction}
      >
        {actions.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="menuitem"
            onPress={() => select(action)}
            style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.accent }]}
          >
            <action.icon size={18} color={colors.mutedForeground} />
            <Text size="base">{action.label}</Text>
          </Pressable>
        ))}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
});
