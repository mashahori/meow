import { zodResolver } from '@hookform/resolvers/zod';
import { Coins, Tag } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { BudgetCategory } from '../lib/budget-api';
import { getCategoryGroupName } from '../lib/category-groups';
import { useCategoryGroupsQuery, useSaveCategoryMutation } from '../hooks/use-budget-categories';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Spinner } from './ui/spinner';
import { Select } from './ui/select';
import { useTranslation } from '../contexts/language-context';

function createCategoryFormSchema(t: (text: string) => string) {
  return z.object({
    name: z.string().trim().min(1, t('Enter a category name')).max(100, t('Maximum 100 characters')),
    plannedAmount: z
      .string()
      .regex(/^(?:0|[1-9]\d{0,9})$/, t('Enter a whole amount')),
    // An empty string means the category has no group.
    groupSlug: z.string(),
  });
}

type CategoryFormValues = z.infer<ReturnType<typeof createCategoryFormSchema>>;

type CategoryFormDialogProps = {
  budgetId: string;
  currency: string;
  category?: BudgetCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CategoryFormDialog({
  budgetId,
  currency,
  category,
  open,
  onOpenChange,
}: CategoryFormDialogProps) {
  const { t } = useTranslation();
  const categoryFormSchema = createCategoryFormSchema(t);
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? '',
      plannedAmount: category?.plannedAmount ?? '',
      groupSlug: category?.groupSlug ?? '',
    },
  });
  const mutation = useSaveCategoryMutation(budgetId, category, {
    onSuccess: () => onOpenChange(false),
  });
  const groupsQuery = useCategoryGroupsQuery(open);
  // The category's own group is always offered, so it stays selected while the list is loading or unavailable.
  const groupSlugs = (groupsQuery.data ?? []).map((group) => group.slug);
  if (category?.groupSlug && !groupSlugs.includes(category.groupSlug)) {
    groupSlugs.unshift(category.groupSlug);
  }
  const { reset: resetForm } = form;
  const { reset: resetMutation } = mutation;
  const nameLength = useWatch({ control: form.control, name: 'name' }).length;

  useEffect(() => {
    if (!open) return;

    resetForm({
      name: category?.name ?? '',
      plannedAmount: category?.plannedAmount ?? '',
      groupSlug: category?.groupSlug ?? '',
    });
    resetMutation();
  }, [category, open, resetForm, resetMutation]);

  const onSubmit = form.handleSubmit(({ groupSlug, ...values }) =>
    mutation.mutate({ ...values, groupSlug: groupSlug || null }),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) {
          resetForm();
          resetMutation();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(category ? 'Edit category' : 'Create a category')}</DialogTitle>
          <DialogDescription>
            {category
              ? t('Update the category name, group or planned amount.')
              : t('Add a category and its planned spending amount to this budget.')}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={onSubmit} noValidate>
          <Field
            label={t('Category name')}
            htmlFor="category-name"
            error={form.formState.errors.name?.message}
            counter={{ length: nameLength, max: 100 }}
          >
            <div className="relative">
              <Tag className="absolute left-4 top-3.5 size-[18px] text-muted-foreground" />
              <Input
                id="category-name"
                className="pl-11"
                placeholder={t('e.g. Groceries')}
                autoFocus
                {...form.register('name')}
              />
            </div>
          </Field>
          <Field label={t('Group')} htmlFor="category-group">
            <Controller
              control={form.control}
              name="groupSlug"
              render={({ field }) => (
                <Select
                  id="category-group"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder={t('No group')}
                  options={[
                    { value: '', label: t('No group') },
                    ...groupSlugs.map((slug) => ({
                      value: slug,
                      label: t(getCategoryGroupName(slug)),
                    })),
                  ]}
                />
              )}
            />
          </Field>
          <Field
            label={`${t('Planned amount')} (${currency})`}
            htmlFor="category-planned-amount"
            error={form.formState.errors.plannedAmount?.message}
          >
            <div className="relative">
              <Coins className="absolute left-4 top-3.5 size-[18px] text-muted-foreground" />
              <Input
                id="category-planned-amount"
                className="pl-11"
                inputMode="numeric"
                placeholder="0"
                {...form.register('plannedAmount')}
              />
            </div>
          </Field>
          {mutation.isError ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {mutation.error instanceof Error
                ? t(mutation.error.message)
                : t(category ? 'Unable to update category.' : 'Unable to create category.')}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              {t('Cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner />
                  {t('Saving…')}
                </>
              ) : category ? (
                t('Save changes')
              ) : (
                t('Create category')
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
