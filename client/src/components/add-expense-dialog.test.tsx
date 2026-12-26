// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Budget } from '../lib/budget-api';
import { AddExpenseDialog } from './add-expense-dialog';

const { mockBudgetDetailsQuery, mockUseQueries } = vi.hoisted(() => ({
  mockBudgetDetailsQuery: vi.fn(),
  mockUseQueries: vi.fn(),
}));

vi.mock('@tanstack/react-query', () => ({
  useQueries: mockUseQueries,
}));

vi.mock('../contexts/language-context', () => ({
  useTranslation: () => ({ t: (text: string) => text }),
}));

vi.mock('../hooks/use-budgets', () => ({
  useBudgetDetailsQuery: mockBudgetDetailsQuery,
}));

vi.mock('../hooks/use-expenses', () => ({
  useCreateExpenseMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  }),
}));

const budget: Budget = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Monthly',
  startDate: '2026-11-01',
  endDate: '2026-11-30',
  status: 'active',
  initialAmount: '1000',
  currency: 'RUB',
  plannedAmount: '1000',
  spentAmount: '0',
  remainingAmount: '1000',
  isActive: true,
};

describe('AddExpenseDialog category select', () => {
  afterEach(() => {
    cleanup();
  });

  it('disables the category select when the budget has no categories', () => {
    mockUseQueries.mockReturnValue([{ data: { categories: [] } }]);
    mockBudgetDetailsQuery.mockReturnValue({ data: { categories: [] } });
    render(<AddExpenseDialog budgets={[budget]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveProperty('disabled', true);
  });

  it('enables the category select when the budget has categories', () => {
    const categories = [
      {
        id: '22222222-2222-4222-8222-222222222222',
        name: 'Food',
        groupSlug: null,
        plannedAmount: '500',
        spentAmount: '0',
      },
    ];
    mockUseQueries.mockReturnValue([{ data: { categories } }]);
    mockBudgetDetailsQuery.mockReturnValue({
      data: { categories },
    });
    render(<AddExpenseDialog budgets={[budget]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveProperty('disabled', false);
  });

  it('only lists budgets that have categories', () => {
    mockUseQueries.mockReturnValue([
      { data: { categories: [{ id: 'category-id' }] } },
      { data: { categories: [] } },
    ]);
    mockBudgetDetailsQuery.mockReturnValue({ data: { categories: [{ id: 'category-id' }] } });
    const budgetWithoutCategories = { ...budget, id: '33333333-3333-4333-8333-333333333333', name: 'Empty' };
    render(<AddExpenseDialog budgets={[budget, budgetWithoutCategories]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));
    fireEvent.click(screen.getByRole('combobox', { name: 'Budget' }));

    expect(screen.getByRole('option', { name: budget.name })).not.toBeNull();
    expect(screen.queryByRole('option', { name: budgetWithoutCategories.name })).toBeNull();
  });
});
