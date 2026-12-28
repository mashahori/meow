import {
  ArrowLeft,
  Ellipsis,
  Pencil,
  Plus,
  ReceiptText,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Menu } from '@base-ui/react/menu';
import { CategoryFormDialog } from '../components/category-form-dialog';
import { CategoryGroupIcon } from '../components/category-group-icon';
import { ExpenseFormDialog } from '../components/expense-form-dialog';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Spinner } from '../components/ui/spinner';
import type { Expense } from '../lib/expense-api';
import { formatDate } from '../lib/date-format';
import { formatNumberWithSpaceGrouping } from '../lib/number-format';
import { useBudgetDetailsQuery } from '../hooks/use-budgets';
import { useDeleteCategoryMutation } from '../hooks/use-budget-categories';
import { useCategoryExpensesQuery, useDeleteExpenseMutation } from '../hooks/use-expenses';
import { useTranslation } from '../contexts/language-context';

function formatMoney(amount: string | number, currency: string, locale: string) {
  return formatNumberWithSpaceGrouping(amount, locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });
}

export function CategoryDetailsPage() {
  const { t, locale } = useTranslation();
  const { budgetId, categoryId } = useParams();
  const navigate = useNavigate();
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [deleteCategoryDialogOpen, setDeleteCategoryDialogOpen] = useState(false);
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense>();
  const [deletingExpense, setDeletingExpense] = useState<Expense>();
  const budgetQuery = useBudgetDetailsQuery(budgetId);
  const category = budgetQuery.data?.categories.find((item) => item.id === categoryId);
  const expensesQuery = useCategoryExpensesQuery(categoryId, Boolean(category));
  const deleteMutation = useDeleteExpenseMutation(budgetId, categoryId, {
    onSuccess: () => setDeletingExpense(undefined),
  });
  const deleteCategoryMutation = useDeleteCategoryMutation(budgetId, {
    onSuccess: () => navigate(`/budgets/${budgetId}`),
  });

  if (budgetQuery.isPending && budgetId) {
    return (
      <section className="mx-auto max-w-5xl">
        <div className="flex min-h-64 items-center justify-center gap-3 rounded-xl border border-border bg-card text-sm font-medium text-muted-foreground shadow-sm">
          <Spinner className="size-5 text-primary" aria-label={t('Loading budget')} />
          {t('Loading category…')}
        </div>
      </section>
    );
  }

  if (budgetQuery.isError || !budgetQuery.data || !budgetId) {
    return (
      <CategoryPageError
        budgetId={budgetId}
        message={
          budgetQuery.error instanceof Error
            ? t(budgetQuery.error.message)
            : !budgetId
            ? t('Budget not found.')
            : t('Unable to load budget.')
        }
      />
    );
  }

  const budget = budgetQuery.data;
  if (!category) {
    return (
      <CategoryPageError
        budgetId={budgetId}
        message={categoryId ? t('Category not found in this budget.') : t('Category not found.')}
      />
    );
  }

  const categoryPlanned = Number(category.plannedAmount);
  const categorySpent = Number(category.spentAmount);
  const spendPercent =
    categoryPlanned > 0 ? Math.min((categorySpent / categoryPlanned) * 100, 100) : 0;
  const isOverSpent = categorySpent > categoryPlanned;

  return (
    <section className="mx-auto max-w-5xl">
      <Link
        to={`/budgets/${budget.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {budget.name}
      </Link>

      <header className="mt-6 rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-primary">
              <CategoryGroupIcon groupSlug={category.groupSlug} size={22} />
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t('Category details')}
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground">
                {category.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{budget.name}</p>
            </div>
          </div>
          <Menu.Root>
            <Menu.Trigger
              aria-label={`${t('Actions for')} ${category.name}`}
              render={<Button variant="ghost" size="icon-sm" />}
            >
              <Ellipsis aria-hidden="true" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={6} align="end" className="z-50">
                <Menu.Popup className="min-w-40 rounded-lg border border-border bg-white p-1 shadow-lg outline-none">
                  <Menu.Item
                    onClick={() => setCategoryFormOpen(true)}
                    className="flex cursor-default items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground outline-none data-highlighted:bg-muted"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    {t('Edit')}
                  </Menu.Item>
                  <Menu.Item
                    onClick={() => {
                      deleteCategoryMutation.reset();
                      setDeleteCategoryDialogOpen(true);
                    }}
                    className="flex cursor-default items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive outline-none data-highlighted:bg-destructive/10"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    {t('Delete')}
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-5 border-t border-border pt-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">{t('Planned')}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {formatMoney(category.plannedAmount, budget.currency, locale)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('Spent')}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {formatMoney(category.spentAmount, budget.currency, locale)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('Remaining')}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {formatMoney(
                Number(category.plannedAmount) - Number(category.spentAmount),
                budget.currency,
                locale,
              )}
            </p>
          </div>
        </div>
        <div
          className="mt-5 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label={t('Category spent')}
          aria-valuemin={0}
          aria-valuemax={categoryPlanned || 1}
          aria-valuenow={Math.min(Math.max(categorySpent, 0), categoryPlanned || 1)}
        >
          <div
            className={`h-full rounded-full ${isOverSpent ? 'bg-progress-over' : 'bg-progress-ok'}`}
            style={{ width: `${spendPercent}%` }}
          />
        </div>
      </header>

      <section className="mt-9">
        <div className="flex items-start justify-between gap-4 flex-col">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              {t('Expenses')}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => {
                setEditingExpense(undefined);
                setExpenseFormOpen(true);
              }}
            >
              <Plus />
              {t('Add expense')}
            </Button>
          </div>
        </div>

        {expensesQuery.isPending ? (
          <div className="mt-4 flex min-h-40 items-center justify-center gap-3 rounded-xl border border-border bg-white text-sm font-medium text-muted-foreground shadow-sm">
            <Spinner className="size-5 text-primary" aria-label={t('Loading expenses')} />
            {t('Loading expenses…')}
          </div>
        ) : expensesQuery.isError ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-border bg-white p-6 text-sm font-medium text-destructive shadow-sm"
          >
            {expensesQuery.error instanceof Error
              ? t(expensesQuery.error.message)
              : t('Unable to load expenses.')}
          </p>
        ) : expensesQuery.data.length > 0 ? (
          <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-white shadow-sm">
            {expensesQuery.data.map((expense) => (
              <article
                key={expense.id}
                className="flex items-center justify-between gap-3 p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                    <CategoryGroupIcon
                      groupSlug={category.groupSlug}
                      fallback={ReceiptText}
                      className="size-5"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {expense.note || t('Expense')}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      {formatDate(expense.spentAt)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <p className="font-display text-lg font-semibold text-foreground">
                    {formatMoney(expense.amount, budget.currency, locale)}
                  </p>
                  <Menu.Root>
                    <Menu.Trigger
                      aria-label={`${t('Actions for')} ${expense.note || formatDate(expense.spentAt)}`}
                      render={<Button variant="ghost" size="icon-sm" />}
                    >
                      <Ellipsis aria-hidden="true" />
                    </Menu.Trigger>
                    <Menu.Portal>
                      <Menu.Positioner sideOffset={6} align="end" className="z-50">
                        <Menu.Popup className="min-w-40 rounded-lg border border-border bg-white p-1 shadow-lg outline-none">
                          <Menu.Item
                            onClick={() => {
                              deleteMutation.reset();
                              setEditingExpense(expense);
                              setExpenseFormOpen(true);
                            }}
                            className="flex cursor-default items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground outline-none data-highlighted:bg-muted"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                            {t('Edit')}
                          </Menu.Item>
                          <Menu.Item
                            onClick={() => {
                              deleteMutation.reset();
                              setDeletingExpense(expense);
                            }}
                            className="flex cursor-default items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive outline-none data-highlighted:bg-destructive/10"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                            {t('Delete')}
                          </Menu.Item>
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.Root>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-white px-6 py-12 text-center">
            <ReceiptText className="mx-auto size-9 text-muted-foreground" />
            <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
              {t('No expenses yet')}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('Expenses for this category will appear here once they are added.')}
            </p>
          </div>
        )}
      </section>
      <CategoryFormDialog
        budgetId={budget.id}
        currency={budget.currency}
        category={category}
        open={categoryFormOpen}
        onOpenChange={setCategoryFormOpen}
      />
      <ExpenseFormDialog
        budgetId={budget.id}
        categoryId={category.id}
        categories={budget.categories}
        startDate={budget.startDate}
        endDate={budget.endDate}
        currency={budget.currency}
        expense={editingExpense}
        open={expenseFormOpen}
        onOpenChange={(open) => {
          setExpenseFormOpen(open);
          if (!open) setEditingExpense(undefined);
        }}
      />
      <Dialog
        open={deleteCategoryDialogOpen}
        onOpenChange={(open) => {
          setDeleteCategoryDialogOpen(open);
          if (!open) deleteCategoryMutation.reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Delete category?')}</DialogTitle>
            <DialogDescription>
              “{category.name}” {t('will be removed from this budget together with all its expenses.')}
            </DialogDescription>
          </DialogHeader>
          {deleteCategoryMutation.isError ? (
            <p role="alert" className="mb-4 text-sm font-medium text-destructive">
              {deleteCategoryMutation.error instanceof Error
                ? t(deleteCategoryMutation.error.message)
                : t('Unable to delete category.')}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteCategoryDialogOpen(false)}
              disabled={deleteCategoryMutation.isPending}
            >
              {t('Cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => deleteCategoryMutation.mutate(category.id)}
              disabled={deleteCategoryMutation.isPending}
            >
              {deleteCategoryMutation.isPending ? (
                <>
                  <Spinner />
                  {t('Deleting…')}
                </>
              ) : (
                <>
                  <Trash2 />
                  {t('Delete category')}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(deletingExpense)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingExpense(undefined);
            deleteMutation.reset();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Delete expense?')}</DialogTitle>
            <DialogDescription>
              {t('This expense will be permanently removed from the category.')}
            </DialogDescription>
          </DialogHeader>
          {deleteMutation.isError ? (
            <p role="alert" className="mb-4 text-sm font-medium text-destructive">
              {deleteMutation.error instanceof Error
                ? t(deleteMutation.error.message)
                : t('Unable to delete expense.')}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingExpense(undefined)}
              disabled={deleteMutation.isPending}
            >
              {t('Cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (deletingExpense) deleteMutation.mutate(deletingExpense.id);
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Spinner />
                  {t('Deleting…')}
                </>
              ) : (
                <>
                  <Trash2 />
                  {t('Delete expense')}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function CategoryPageError({ budgetId, message }: { budgetId?: string; message: string }) {
  const { t } = useTranslation();
  return (
    <section className="mx-auto max-w-5xl">
      <Link
        to={budgetId ? `/budgets/${budgetId}` : '/budgets'}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t(budgetId ? 'Budget details' : 'All budgets')}
      </Link>
      <p
        role="alert"
        className="mt-6 rounded-xl border border-border bg-card p-6 text-sm font-medium text-destructive shadow-sm"
      >
        {message}
      </p>
    </section>
  );
}
