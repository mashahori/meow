import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useTranslation } from '../contexts/language-context';
import { useBudgetDetailsQuery } from '../hooks/use-budgets';
import { useCreateExpenseMutation } from '../hooks/use-expenses';
import type { Budget } from '../lib/budget-api';
import { createExpenseFormSchema } from '../lib/expense-form-schema';
import { DatePickerField } from './date-picker-field';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Spinner } from './ui/spinner';

const selectClassName =
  'h-12 w-full rounded-xl border border-input bg-transparent px-4 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

function createAddExpenseSchema(t: (text: string) => string) {
  return createExpenseFormSchema(t).extend({
    budgetId: z.string().min(1, t('Select a budget')),
  });
}

type AddExpenseFormValues = z.infer<ReturnType<typeof createAddExpenseSchema>>;

function getToday() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
}

type AddExpenseDialogProps = {
  budgets: Budget[];
};

export function AddExpenseDialog({ budgets }: AddExpenseDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={budgets.length === 0}>
        <Plus />
        {t('Add expense')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {/* The form unmounts together with the dialog content, so each opening starts empty. */}
          <AddExpenseForm
            budgets={budgets}
            onSaved={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

type AddExpenseFormProps = {
  budgets: Budget[];
  onSaved: () => void;
  onCancel: () => void;
};

function AddExpenseForm({ budgets, onSaved, onCancel }: AddExpenseFormProps) {
  const { t } = useTranslation();
  const form = useForm<AddExpenseFormValues>({
    resolver: zodResolver(createAddExpenseSchema(t)),
    defaultValues: {
      budgetId: budgets[0]?.id ?? '',
      categoryId: '',
      amount: '',
      spentAt: getToday(),
      note: '',
    },
  });
  const mutation = useCreateExpenseMutation({ onSuccess: onSaved });
  const budgetId = useWatch({ control: form.control, name: 'budgetId' });
  const noteLength = useWatch({ control: form.control, name: 'note' }).length;
  const selectedBudget = budgets.find((budget) => budget.id === budgetId);
  const budgetDetailsQuery = useBudgetDetailsQuery(budgetId || undefined);
  const categories = budgetDetailsQuery.data?.categories ?? [];

  const onSubmit = form.handleSubmit((values) => {
    if (!selectedBudget) return;
    if (values.spentAt < selectedBudget.startDate || values.spentAt > selectedBudget.endDate) {
      form.setError('spentAt', { message: t('Date must be within the budget period') });
      return;
    }
    mutation.mutate({
      budgetId: values.budgetId,
      categoryId: values.categoryId,
      amount: values.amount,
      spentAt: values.spentAt,
      ...(values.note ? { note: values.note } : {}),
    });
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('Add an expense')}</DialogTitle>
        <DialogDescription>
          {t('Choose a budget and category for the new expense.')}
        </DialogDescription>
      </DialogHeader>
      <form className="w-full min-w-0 space-y-5" onSubmit={onSubmit} noValidate>
        <Field
          label={t('Budget')}
          htmlFor="expense-budget"
          error={form.formState.errors.budgetId?.message}
        >
          <select
            id="expense-budget"
            className={selectClassName}
            {...form.register('budgetId', { onChange: () => form.setValue('categoryId', '') })}
          >
            <option value="">{t('Select a budget')}</option>
            {budgets.map((budget) => (
              <option key={budget.id} value={budget.id}>
                {budget.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t('Category')}
          htmlFor="expense-category"
          error={form.formState.errors.categoryId?.message}
        >
          <select
            id="expense-category"
            className={selectClassName}
            disabled={!selectedBudget}
            {...form.register('categoryId')}
          >
            <option value="">{t('Select a category')}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={`${t('Amount')}${selectedBudget ? ` (${selectedBudget.currency})` : ''}`}
          htmlFor="expense-amount"
          error={form.formState.errors.amount?.message}
        >
          <Input
            id="expense-amount"
            inputMode="numeric"
            placeholder="0"
            {...form.register('amount')}
          />
        </Field>
        <Field
          label={t('Note')}
          htmlFor="expense-note"
          error={form.formState.errors.note?.message}
          counter={{ length: noteLength, max: 200 }}
        >
          <Input
            id="expense-note"
            placeholder={t('What was this expense for?')}
            maxLength={200}
            {...form.register('note')}
          />
        </Field>
        <Controller
          control={form.control}
          name="spentAt"
          render={({ field }) => (
            <DatePickerField
              id="expense-date"
              label={t('Date')}
              value={field.value}
              onChange={field.onChange}
              error={form.formState.errors.spentAt?.message}
              min={selectedBudget?.startDate}
              max={selectedBudget?.endDate}
            />
          )}
        />
        {mutation.isError ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {mutation.error instanceof Error
              ? t(mutation.error.message)
              : t('Unable to create expense.')}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onCancel} disabled={mutation.isPending}>
            {t('Cancel')}
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Spinner />
                {t('Saving…')}
              </>
            ) : (
              t('Add expense')
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
