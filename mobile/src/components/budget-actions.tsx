import { Archive, CircleCheck, Copy, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import { useBudgetActiveMutation } from '@/hooks/use-budget-active';
import { useBudgetArchiveMutation } from '@/hooks/use-budget-archive';
import { useBudgetCloneMutation } from '@/hooks/use-budget-clone';
import { useDeleteBudgetMutation } from '@/hooks/use-budgets';
import type { Budget } from '@/lib/budget-api';
import { getErrorMessage } from '@/lib/error-message';
import { BudgetFormDialog } from './budget-form-dialog';
import { ActionMenu } from './ui/action-menu';
import { DeleteDialog } from './ui/dialog';

type BudgetActionsProps = {
  budget: Budget;
  onCloned?: (budget: Budget) => void;
  onDeleted?: () => void;
};

export function BudgetActions({ budget, onCloned, onDeleted }: BudgetActionsProps) {
  const { t } = useTranslation();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isArchived = budget.status === 'archived';
  const archiveMutation = useBudgetArchiveMutation(budget.id, isArchived);
  const activeMutation = useBudgetActiveMutation(budget.id, budget.isActive);
  const cloneMutation = useBudgetCloneMutation(budget.id);
  const deleteMutation = useDeleteBudgetMutation({
    onSuccess: () => {
      setDeleteOpen(false);
      onDeleted?.();
    },
  });

  const showError = (fallback: string) => (error: unknown) =>
    Alert.alert(t('Request failed'), getErrorMessage(error, t, fallback));

  return (
    <>
      <ActionMenu
        name={budget.name}
        actions={[
          { label: t('Edit'), icon: Pencil, onSelect: () => setEditOpen(true) },
          {
            label: t('Clone'),
            icon: Copy,
            onSelect: () =>
              cloneMutation.mutate(undefined, {
                onSuccess: (clonedBudget) => onCloned?.(clonedBudget),
                onError: showError('Unable to clone budget.'),
              }),
          },
          ...(isArchived
            ? []
            : [
                {
                  label: t(budget.isActive ? 'Make inactive' : 'Make active'),
                  icon: CircleCheck,
                  onSelect: () =>
                    activeMutation.mutate(undefined, {
                      onError: showError('Unable to update active budget.'),
                    }),
                },
              ]),
          {
            label: t(isArchived ? 'Restore from archive' : 'Archive'),
            icon: Archive,
            onSelect: () =>
              archiveMutation.mutate(undefined, {
                onError: showError('Unable to update budget archive.'),
              }),
          },
          {
            label: t('Delete'),
            icon: Trash2,
            onSelect: () => {
              deleteMutation.reset();
              setDeleteOpen(true);
            },
          },
        ]}
      />
      <BudgetFormDialog budget={budget} open={editOpen} onClose={() => setEditOpen(false)} />
      <DeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t('Delete budget?')}
        description={`“${budget.name}” ${t('will be permanently deleted along with its categories and expenses.')}`}
        confirmLabel={t('Delete budget')}
        mutation={deleteMutation}
        errorFallback="Unable to delete budget."
        onConfirm={() => deleteMutation.mutate(budget.id)}
      />
    </>
  );
}
