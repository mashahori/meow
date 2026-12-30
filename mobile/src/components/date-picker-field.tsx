import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import {
  formatMonthLabel,
  getCurrentMonth,
  getMonthWeeks,
  shiftMonth,
  weekdayNames,
} from '@/lib/calendar';
import { formatDate } from '@/lib/date-format';
import { colors } from '@/theme';
import { IconButton } from './ui/button';
import { Field } from './ui/field';
import { Text } from './ui/text';

type DatePickerFieldProps = {
  label: string;
  // ISO date (YYYY-MM-DD), as stored in the form and sent to the API.
  value: string;
  onChange: (value: string) => void;
  error?: string;
  min?: string;
  max?: string;
};

export function DatePickerField({ label, value, onChange, error, min, max }: DatePickerFieldProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const displayValue = value ? formatDate(value) : t('Select a date');

  return (
    <Field label={label} error={error}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${displayValue}`}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={[styles.trigger, error ? styles.invalid : null]}
      >
        <CalendarDays size={18} color={colors.mutedForeground} />
        <Text
          numberOfLines={1}
          color={value ? colors.foreground : colors.mutedForeground}
          style={styles.value}
        >
          {displayValue}
        </Text>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}
      >
        <View style={styles.container}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Close')}
            style={styles.backdrop}
            onPress={close}
          />
          <View style={styles.calendar} accessibilityViewIsModal>
            <Calendar
              value={value}
              min={min}
              max={max}
              onSelect={(date) => {
                onChange(date);
                close();
              }}
            />
          </View>
        </View>
      </Modal>
    </Field>
  );
}

type CalendarProps = {
  value: string;
  min?: string;
  max?: string;
  onSelect: (date: string) => void;
};

function Calendar({ value, min, max, onSelect }: CalendarProps) {
  const { t, language } = useTranslation();
  const [month, setMonth] = useState((value || min || getCurrentMonth()).slice(0, 7));

  return (
    <>
      <View style={styles.monthHeader}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={t('Previous month')}
          disabled={min !== undefined && month <= min.slice(0, 7)}
          onPress={() => setMonth((current) => shiftMonth(current, -1))}
        />
        <Text weight="semibold">{formatMonthLabel(month, language)}</Text>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel={t('Next month')}
          disabled={max !== undefined && month >= max.slice(0, 7)}
          onPress={() => setMonth((current) => shiftMonth(current, 1))}
        />
      </View>
      <View style={styles.week}>
        {weekdayNames[language].map((weekday) => (
          <Text key={weekday} size="xs" color={colors.mutedForeground} style={styles.weekday}>
            {weekday}
          </Text>
        ))}
      </View>
      {getMonthWeeks(month).map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.map((date, dayIndex) => {
            if (!date) return <View key={dayIndex} style={styles.day} />;

            const selected = date === value;
            const disabled = (min !== undefined && date < min) || (max !== undefined && date > max);
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={formatDate(date)}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => onSelect(date)}
                style={({ pressed }) => [
                  styles.day,
                  pressed && { backgroundColor: colors.accent },
                  selected && { backgroundColor: colors.primary },
                  disabled && { opacity: 0.35 },
                ]}
              >
                <Text color={selected ? colors.primaryForeground : colors.foreground}>
                  {Number(date.slice(8))}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  invalid: { borderColor: colors.invalid, backgroundColor: colors.invalidBackground },
  value: { flex: 1 },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  calendar: {
    width: '100%',
    maxWidth: 340,
    gap: 4,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  day: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
});
