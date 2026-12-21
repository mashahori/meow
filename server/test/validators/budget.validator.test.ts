import { describe, expect, it } from '@jest/globals';
import {
  validateCreateBudgetPayload,
  validateUpdateBudgetPayload,
} from '../../src/validators/budget.validator';

describe('budget validators', () => {
  it('accepts a valid create payload and trims the name', () => {
    expect(
      validateCreateBudgetPayload({
        name: '  June  ',
        startDate: '2026-06-01',
        endDate: '2026-06-30',
        initialAmount: 10_000,
        currency: 'RUB',
      }),
    ).toEqual({
      name: 'June',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 10_000,
      currency: 'RUB',
    });
  });

  it('limits budget names to 100 characters', () => {
    const payload = {
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 10_000,
      currency: 'RUB',
    };

    expect(validateCreateBudgetPayload({ ...payload, name: 'a'.repeat(100) }).name).toHaveLength(100);
    expect(() => validateCreateBudgetPayload({ ...payload, name: 'a'.repeat(101) })).toThrow();
  });

  it.each([
    {
      name: '',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 0,
      currency: 'RUB',
    },
    {
      name: 'x',
      startDate: '2026-06-31',
      endDate: '2026-07-01',
      initialAmount: 0,
      currency: 'RUB',
    },
    {
      name: 'x',
      startDate: '2026-06-10',
      endDate: '2026-06-01',
      initialAmount: 0,
      currency: 'RUB',
    },
    {
      name: 'x',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: -1,
      currency: 'RUB',
    },
    {
      name: 'x',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 10.5,
      currency: 'RUB',
    },
    {
      name: 'x',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 0,
      currency: 'GBP',
    },
    {
      name: 'June',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      initialAmount: 0,
      currency: 'RUB',
    },
  ])('rejects invalid create payload %#', (body) => {
    expect(() => validateCreateBudgetPayload(body)).toThrow();
  });

  it('requires at least one field on update and rejects unknown ones', () => {
    expect(() => validateUpdateBudgetPayload({})).toThrow();
    expect(() => validateUpdateBudgetPayload({ status: 'archived' })).toThrow();
    expect(validateUpdateBudgetPayload({ name: 'New' })).toEqual({ name: 'New' });
  });

  it('accepts amount and currency fields on update', () => {
    expect(
      validateUpdateBudgetPayload({ initialAmount: 10_000, currency: 'USD' }),
    ).toEqual({ initialAmount: 10_000, currency: 'USD' });
  });

  it('accepts KZT as a budget currency', () => {
    expect(
      validateUpdateBudgetPayload({ initialAmount: 10_000, currency: 'KZT' }),
    ).toEqual({ initialAmount: 10_000, currency: 'KZT' });
  });

  it.each([
    { initialAmount: -1 },
    { initialAmount: 0 },
    { initialAmount: 10.5 },
    { currency: 'GBP' },
  ])('rejects invalid amount or currency on update %#', (body) => {
    expect(() => validateUpdateBudgetPayload(body)).toThrow();
  });
});
