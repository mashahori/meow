import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useTranslation } from '@/contexts/language-context';
import { useBudgetDetailsQuery } from '@/hooks/use-budgets';
import { useCreateExpenseMutation, useSaveExpenseMutation } from '@/hooks/use-expenses';
import type { Budget, BudgetDetails } from '@/lib/budget-api';
import { toIsoDate } from '@/lib/calendar';
import { getErrorMessage } from '@/lib/error-message';
import type { Expense } from '@/lib/expense-api';
import { createExpenseFormSchema } from '@/lib/expense-form-schema';
import { DatePickerField } from './date-picker-field';
import { Dialog, DialogActions, FormError } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Select } from './ui/select';

type ExpenseFormValues = z.infer<ReturnType<typeof createExpenseFormSchema>>;
type Option = { value: string; label: string };

function isWithinPeriod(date: string, budget: Budget) {
  return date >= budget.startDate && date <= budget.endDate;
}

function getDefaultDate(budget: Budget | undefined) {
  const today = toIsoDate(new Date());
  return budget && !isWithinPeriod(today, budget) ? budget.startDate : today;
}

type ExpenseFieldsProps = {
  budget: Budget | undefined;
  defaultValues: ExpenseFormValues;
  // Left out when the category is fixed by the screen the form was opened from.
  categories?: Option[];
  renderBudgetField?: (resetCategory: () => void) => ReactNode;
  submitLabel: string;
  errorFallback: string;
  mutation: { isPending: boolean; isError: boolean; error: unknown };
  onSubmit: (values: ExpenseFormValues) => void;
  onCancel: () => void;
};

function ExpenseFields({
  budget,
  defaultValues,
  categories,
  renderBudgetField,
  submitLabel,
  errorFallback,
  mutation,
  onSubmit,
  onCancel,
}: ExpenseFieldsProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(createExpenseFormSchema(t)),
    defaultValues,
  });
  const noteLength = useWatch({ control, name: 'note' }).length;
  const amountLabel = budget ? `${t('Amount')} (${budget.currency})` : t('Amount');
  const submit = handleSubmit((values) => {
    if (!budget) return;
    if (!isWithinPeriod(values.spentAt, budget)) {
      setError('spentAt', { message: t('Date must be within the budget period') });
      return;
    }
    onSubmit(values);
  });

  return (
    <>
      {renderBudgetField?.(() => setValue('categoryId', ''))}
      {categories ? (
        <Field label={t('Category')} error={errors.categoryId?.message}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                label={t('Category')}
                value={field.value}
                onValueChange={field.onChange}
                disabled={categories.length === 0}
                placeholder={t('Select a category')}
                options={categories}
                invalid={Boolean(errors.categoryId)}
              />
            )}
          />
        </Field>
      ) : null}
      <Field label={amountLabel} error={errors.amount?.message}>
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <Input
              accessibilityLabel={amountLabel}
              inputMode="numeric"
              placeholder="0"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={Boolean(errors.amount)}
            />
          )}
        />
      </Field>
      <Field
        label={t('Note')}
        error={errors.note?.message}
        counter={{ length: noteLength, max: 200 }}
      >
        <Controller
          control={control}
          name="note"
          render={({ field }) => (
            <Input
              accessibilityLabel={t('Note')}
              placeholder={t('What was this expense for?')}
              maxLength={200}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={Boolean(errors.note)}
            />
          )}
        />
      </Field>
      <Controller
        control={control}
        name="spentAt"
        render={({ field }) => (
          <DatePickerField
            label={t('Date')}
            value={field.value}
            onChange={field.onChange}
            error={errors.spentAt?.message}
            min={budget?.startDate}
            max={budget?.endDate}
          />
        )}
      />
      {mutation.isError ? (
        <FormError message={getErrorMessage(mutation.error, t, errorFallback)} />
      ) : null}
      <DialogActions
        submitLabel={submitLabel}
        pendingLabel={t('Saving…')}
        pending={mutation.isPending}
        onSubmit={() => void submit()}
        onCancel={onCancel}
      />
    </>
  );
}

type ExpenseFormProps = {
  budget: BudgetDetails;
  categoryId: string;
  expense?: Expense;
  onClose: () => void;
};

// Adds an expense to the given category or edits an existing one.
export function ExpenseFormDialog({ open, ...props }: ExpenseFormProps & { open: boolean }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={props.onClose}
      title={t(props.expense ? 'Edit expense' : 'Add an expense')}
      description={t(
        props.expense
          ? 'Update the expense amount, category, date, or note.'
          : 'Record a new expense in this category.',
      )}
    >
      <ExpenseForm {...props} />
    </Dialog>
  );
}

function ExpenseForm({ budget, categoryId, expense, onClose }: ExpenseFormProps) {
  const { t } = useTranslation();
  const mutation = useSaveExpenseMutation(budget.id, categoryId, expense, { onSuccess: onClose });

  return (
    <ExpenseFields
      budget={budget}
      defaultValues={{
        categoryId: expense?.categoryId ?? categoryId,
        amount: expense?.amount ?? '',
        spentAt: expense?.spentAt ?? getDefaultDate(budget),
        note: expense?.note ?? '',
      }}
      categories={expense && budget.categories.map(({ id, name }) => ({ value: id, label: name }))}
      submitLabel={t(expense ? 'Save changes' : 'Add expense')}
      errorFallback={expense ? 'Unable to update expense.' : 'Unable to create expense.'}
      mutation={mutation}
      onSubmit={(values) => mutation.mutate(values)}
      onCancel={onClose}
    />
  );
}

type AddExpenseFormProps = {
  budgets: Budget[];
  onClose: () => void;
};

// Adds an expense from the dashboard, where the budget and category are chosen in the form.
export function AddExpenseDialog({ open, ...props }: AddExpenseFormProps & { open: boolean }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={props.onClose}
      title={t('Add an expense')}
      description={t('Choose a budget and category for the new expense.')}
    >
      <AddExpenseForm {...props} />
    </Dialog>
  );
}

function AddExpenseForm({ budgets, onClose }: AddExpenseFormProps) {
  const { t } = useTranslation();
  const mutation = useCreateExpenseMutation({ onSuccess: onClose });
  const [budgetId, setBudgetId] = useState(budgets[0]?.id ?? '');
  const budget = budgets.find(({ id }) => id === budgetId);
  const categories = useBudgetDetailsQuery(budgetId || undefined).data?.categories ?? [];

  return (
    <>
      <Field label={t('Budget')}>
        <Select
          label={t('Budget')}
          value={budgetId}
          onValueChange={setBudgetId}
          placeholder={t('Select a budget')}
          options={budgets.map(({ id, name }) => ({ value: id, label: name }))}
        />
      </Field>
      {/* Categories and allowed dates belong to a budget, so changing it starts the form over. */}
      <ExpenseFields
        key={budgetId}
        budget={budget}
        defaultValues={{ categoryId: '', amount: '', spentAt: getDefaultDate(budget), note: '' }}
        categories={categories.map(({ id, name }) => ({ value: id, label: name }))}
        submitLabel={t('Add expense')}
        errorFallback="Unable to create expense."
        mutation={mutation}
        onSubmit={({ note, ...values }) =>
          mutation.mutate({ budgetId, ...values, ...(note ? { note } : {}) })
        }
        onCancel={onClose}
      />
    </>
  );
}
