import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Coins, WalletCards } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { Budget } from '../lib/budget-api';
import { useSaveBudgetMutation } from '../hooks/use-budgets';
import { Button } from './ui/button';
import { DatePickerField } from './date-picker-field';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Spinner } from './ui/spinner';
import { Select } from './ui/select';
import { useTranslation } from '../contexts/language-context';

function createBudgetFormSchema(t: (text: string) => string) {
  return z
    .object({
      name: z.string().trim().min(1, t('Enter a budget name')).max(100, t('Maximum 100 characters')),
      startDate: z.string().date(t('Enter a valid start date')),
      endDate: z.string().date(t('Enter a valid end date')),
      initialAmount: z
        .number({ message: t('Enter an amount') })
        .finite(t('Enter a valid amount'))
        .int(t('Enter a whole amount'))
        .min(1, t('Amount must be greater than zero'))
        .max(9_999_999_999, t('Amount is too large')),
      currency: z.enum(['RUB', 'USD', 'EUR', 'KZT']),
    })
    .refine((data) => data.endDate >= data.startDate, {
      message: t('End date must not be before start date'),
      path: ['endDate'],
    });
}

type BudgetFormValues = z.infer<ReturnType<typeof createBudgetFormSchema>>;

function getDefaultDates() {
  const today = new Date();
  const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
  const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const toDateInput = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  return { startDate: toDateInput(startDate), endDate: toDateInput(endDate) };
}

function getBudgetFormValues(budget?: Budget) {
  return {
    name: budget?.name ?? '',
    startDate: budget?.startDate ?? getDefaultDates().startDate,
    endDate: budget?.endDate ?? getDefaultDates().endDate,
    initialAmount: budget ? Number(budget.initialAmount) : 0,
    currency: budget?.currency ?? 'RUB',
  };
}

function getErrorMessage(error: unknown, action: 'create' | 'update', t: (text: string) => string) {
  return error instanceof Error
    ? t(error.message)
    : t(`Unable to ${action} budget.`);
}

type BudgetFormDialogProps = {
  budget?: Budget;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  renderTrigger?: (open: () => void) => ReactNode | null;
};

export function BudgetFormDialog({
  budget,
  open,
  onOpenChange,
  renderTrigger,
}: BudgetFormDialogProps) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = (nextOpen: boolean) => {
    setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };
  const budgetFormSchema = createBudgetFormSchema(t);
  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: getBudgetFormValues(budget),
  });
  const mutation = useSaveBudgetMutation(budget, {
    onSuccess: () => {
      setOpen(false);
      form.reset();
    },
  });

  const { reset: resetForm } = form;
  const { reset: resetMutation } = mutation;
  const nameLength = useWatch({ control: form.control, name: 'name' }).length;

  // Opening can be triggered by the parent (controlled `open`), so the form must be refilled here.
  useEffect(() => {
    if (!isOpen) return;

    resetForm(getBudgetFormValues(budget));
    resetMutation();
  }, [budget, isOpen, resetForm, resetMutation]);

  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  const openDialog = () => {
    resetForm(getBudgetFormValues(budget));
    resetMutation();
    setOpen(true);
  };
  const action = budget ? 'update' : 'create';

  return (
    <>
      {renderTrigger !== undefined ? (
        renderTrigger(openDialog)
      ) : (
        <Button onClick={openDialog}>
          <WalletCards />
          {t('Create budget')}
        </Button>
      )}
      <Dialog
        open={isOpen}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            form.reset();
            mutation.reset();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t(budget ? 'Edit budget' : 'Create a budget')}</DialogTitle>
            <DialogDescription>
              {budget
                ? t('Update the name, period or starting amount for your budget.')
                : t('Set a name, period and starting amount for your budget.')}
            </DialogDescription>
          </DialogHeader>
          <form className="w-full min-w-0 space-y-5" onSubmit={onSubmit} noValidate>
            <Field
              label={t('Budget name')}
              htmlFor="budget-name"
              error={form.formState.errors.name?.message}
              counter={{ length: nameLength, max: 100 }}
            >
              <div className="relative">
                <WalletCards className="absolute left-4 top-3.5 size-[18px] text-muted-foreground" />
                <Input
                  id="budget-name"
                  className="pl-11"
                  placeholder={t('e.g. Monthly budget')}
                  autoFocus
                  {...form.register('name')}
                />
              </div>
            </Field>

            <div className="grid min-w-0 grid-cols-2 gap-5">
              <Controller
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <DatePickerField
                    id="budget-start-date"
                    label={t('Start date')}
                    value={field.value}
                    onChange={field.onChange}
                    error={form.formState.errors.startDate?.message}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <DatePickerField
                    id="budget-end-date"
                    label={t('End date')}
                    value={field.value}
                    onChange={field.onChange}
                    error={form.formState.errors.endDate?.message}
                  />
                )}
              />
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-5">
              <Field
                label={t('Starting amount')}
                htmlFor="budget-amount"
                error={form.formState.errors.initialAmount?.message}
              >
                <div className="relative">
                  <Coins className="absolute left-4 top-3.5 size-[18px] text-muted-foreground" />
                  <Input
                    id="budget-amount"
                    className="pl-11"
                    type="number"
                    min="1"
                    max="9999999999"
                    step="1"
                    {...form.register('initialAmount', { valueAsNumber: true })}
                  />
                </div>
              </Field>
              <Field label={t('Currency')} htmlFor="budget-currency">
                <Controller
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <Select
                      id="budget-currency"
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      options={[
                        { value: 'RUB', label: 'RUB' },
                        { value: 'USD', label: 'USD' },
                        { value: 'EUR', label: 'EUR' },
                        { value: 'KZT', label: 'KZT' },
                      ]}
                    />
                  )}
                />
              </Field>
            </div>

            {mutation.isError ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {getErrorMessage(mutation.error, action, t)}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpen(false);
                  form.reset();
                  mutation.reset();
                }}
                disabled={mutation.isPending}
              >
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <Spinner />
                    {t('Creating…')}
                  </>
                ) : (
                  <>
                    {t(budget ? 'Save changes' : 'Create budget')}
                    <ArrowRight />
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CreateBudgetDialog() {
  return <BudgetFormDialog />;
}
