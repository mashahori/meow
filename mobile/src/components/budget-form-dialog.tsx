import { zodResolver } from '@hookform/resolvers/zod';
import { Coins, WalletCards } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { useTranslation } from '@/contexts/language-context';
import { useSaveBudgetMutation } from '@/hooks/use-budgets';
import type { Budget } from '@/lib/budget-api';
import { getMonthBounds } from '@/lib/calendar';
import { getErrorMessage } from '@/lib/error-message';
import { DatePickerField } from './date-picker-field';
import { Button } from './ui/button';
import { Dialog, DialogActions, FormError } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Select } from './ui/select';

const currencies = ['RUB', 'USD', 'EUR', 'KZT'] as const;

function createBudgetFormSchema(t: (text: string) => string) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, t('Enter a budget name'))
        .max(100, t('Maximum 100 characters')),
      startDate: z.string().date(t('Enter a valid start date')),
      endDate: z.string().date(t('Enter a valid end date')),
      initialAmount: z
        .string()
        .min(1, t('Enter an amount'))
        .regex(/^\d+$/, t('Enter a whole amount'))
        .refine((value) => Number(value) > 0, t('Amount must be greater than zero'))
        .refine((value) => Number(value) <= 9_999_999_999, t('Amount is too large')),
      currency: z.enum(currencies),
    })
    .refine((data) => data.endDate >= data.startDate, {
      message: t('End date must not be before start date'),
      path: ['endDate'],
    });
}

type BudgetFormValues = z.infer<ReturnType<typeof createBudgetFormSchema>>;

type BudgetFormDialogProps = {
  budget?: Budget;
  open: boolean;
  onClose: () => void;
};

export function BudgetFormDialog({ budget, open, onClose }: BudgetFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t(budget ? 'Edit budget' : 'Create a budget')}
      description={t(
        budget
          ? 'Update the name, period or starting amount for your budget.'
          : 'Set a name, period and starting amount for your budget.',
      )}
    >
      <BudgetForm budget={budget} onClose={onClose} />
    </Dialog>
  );
}

export function CreateBudgetButton() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button title={t('Create budget')} icon={WalletCards} onPress={() => setOpen(true)} />
      <BudgetFormDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function BudgetForm({ budget, onClose }: { budget?: Budget; onClose: () => void }) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(createBudgetFormSchema(t)),
    defaultValues: {
      name: budget?.name ?? '',
      ...(budget ? { startDate: budget.startDate, endDate: budget.endDate } : getMonthBounds()),
      initialAmount: budget ? String(Number(budget.initialAmount)) : '',
      currency: budget?.currency ?? 'RUB',
    },
  });
  const mutation = useSaveBudgetMutation(budget, { onSuccess: onClose });
  const nameLength = useWatch({ control, name: 'name' }).length;
  const onSubmit = handleSubmit((values) =>
    mutation.mutate({ ...values, initialAmount: Number(values.initialAmount) }),
  );

  return (
    <>
      <Field
        label={t('Budget name')}
        error={errors.name?.message}
        counter={{ length: nameLength, max: 100 }}
      >
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <Input
              icon={WalletCards}
              accessibilityLabel={t('Budget name')}
              placeholder={t('e.g. Monthly budget')}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={Boolean(errors.name)}
            />
          )}
        />
      </Field>
      <View style={styles.row}>
        <View style={styles.column}>
          <Controller
            control={control}
            name="startDate"
            render={({ field }) => (
              <DatePickerField
                label={t('Start date')}
                value={field.value}
                onChange={field.onChange}
                error={errors.startDate?.message}
              />
            )}
          />
        </View>
        <View style={styles.column}>
          <Controller
            control={control}
            name="endDate"
            render={({ field }) => (
              <DatePickerField
                label={t('End date')}
                value={field.value}
                onChange={field.onChange}
                error={errors.endDate?.message}
              />
            )}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.column}>
          <Field label={t('Starting amount')} error={errors.initialAmount?.message}>
            <Controller
              control={control}
              name="initialAmount"
              render={({ field }) => (
                <Input
                  icon={Coins}
                  accessibilityLabel={t('Starting amount')}
                  inputMode="numeric"
                  placeholder="0"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  invalid={Boolean(errors.initialAmount)}
                />
              )}
            />
          </Field>
        </View>
        <View style={styles.column}>
          <Field label={t('Currency')}>
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <Select
                  label={t('Currency')}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={currencies.map((currency) => ({ value: currency, label: currency }))}
                />
              )}
            />
          </Field>
        </View>
      </View>
      {mutation.isError ? (
        <FormError
          message={getErrorMessage(
            mutation.error,
            t,
            budget ? 'Unable to update budget.' : 'Unable to create budget.',
          )}
        />
      ) : null}
      <DialogActions
        submitLabel={t(budget ? 'Save changes' : 'Create budget')}
        pendingLabel={t(budget ? 'Saving…' : 'Creating…')}
        pending={mutation.isPending}
        onSubmit={() => void onSubmit()}
        onCancel={onClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  column: { flex: 1, minWidth: 0 },
});
