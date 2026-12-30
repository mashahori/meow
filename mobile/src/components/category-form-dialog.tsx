import { zodResolver } from '@hookform/resolvers/zod';
import { Coins, Tag } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useTranslation } from '@/contexts/language-context';
import { useCategoryGroupsQuery, useSaveCategoryMutation } from '@/hooks/use-budget-categories';
import type { BudgetCategory } from '@/lib/budget-api';
import { getCategoryGroupName } from '@/lib/category-groups';
import { getErrorMessage } from '@/lib/error-message';
import { Dialog, DialogActions, FormError } from './ui/dialog';
import { Field } from './ui/field';
import { Input } from './ui/input';
import { Select } from './ui/select';

function createCategoryFormSchema(t: (text: string) => string) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t('Enter a category name'))
      .max(100, t('Maximum 100 characters')),
    plannedAmount: z.string().regex(/^(?:0|[1-9]\d{0,9})$/, t('Enter a whole amount')),
    // An empty string means the category has no group.
    groupSlug: z.string(),
  });
}

type CategoryFormValues = z.infer<ReturnType<typeof createCategoryFormSchema>>;

type CategoryFormProps = {
  budgetId: string;
  currency: string;
  category?: BudgetCategory;
  onClose: () => void;
};

export function CategoryFormDialog({ open, ...props }: CategoryFormProps & { open: boolean }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={props.onClose}
      title={t(props.category ? 'Edit category' : 'Create a category')}
      description={t(
        props.category
          ? 'Update the category name, group or planned amount.'
          : 'Add a category and its planned spending amount to this budget.',
      )}
    >
      <CategoryForm {...props} />
    </Dialog>
  );
}

function CategoryForm({ budgetId, currency, category, onClose }: CategoryFormProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(createCategoryFormSchema(t)),
    defaultValues: {
      name: category?.name ?? '',
      plannedAmount: category?.plannedAmount ?? '',
      groupSlug: category?.groupSlug ?? '',
    },
  });
  const mutation = useSaveCategoryMutation(budgetId, category, { onSuccess: onClose });
  const groupsQuery = useCategoryGroupsQuery(true);
  // The category's own group is always offered, so it stays selected while the list is loading or unavailable.
  const groupSlugs = (groupsQuery.data ?? []).map((group) => group.slug);
  if (category?.groupSlug && !groupSlugs.includes(category.groupSlug)) {
    groupSlugs.unshift(category.groupSlug);
  }
  const nameLength = useWatch({ control, name: 'name' }).length;
  const onSubmit = handleSubmit(({ groupSlug, ...values }) =>
    mutation.mutate({ ...values, groupSlug: groupSlug || null }),
  );
  const amountLabel = `${t('Planned amount')} (${currency})`;

  return (
    <>
      <Field
        label={t('Category name')}
        error={errors.name?.message}
        counter={{ length: nameLength, max: 100 }}
      >
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <Input
              icon={Tag}
              accessibilityLabel={t('Category name')}
              placeholder={t('e.g. Groceries')}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={Boolean(errors.name)}
            />
          )}
        />
      </Field>
      <Field label={t('Group')}>
        <Controller
          control={control}
          name="groupSlug"
          render={({ field }) => (
            <Select
              label={t('Group')}
              value={field.value}
              onValueChange={field.onChange}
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
      <Field label={amountLabel} error={errors.plannedAmount?.message}>
        <Controller
          control={control}
          name="plannedAmount"
          render={({ field }) => (
            <Input
              icon={Coins}
              accessibilityLabel={amountLabel}
              inputMode="numeric"
              placeholder="0"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={Boolean(errors.plannedAmount)}
            />
          )}
        />
      </Field>
      {mutation.isError ? (
        <FormError
          message={getErrorMessage(
            mutation.error,
            t,
            category ? 'Unable to update category.' : 'Unable to create category.',
          )}
        />
      ) : null}
      <DialogActions
        submitLabel={t(category ? 'Save changes' : 'Create category')}
        pendingLabel={t('Saving…')}
        pending={mutation.isPending}
        onSubmit={() => void onSubmit()}
        onCancel={onClose}
      />
    </>
  );
}
