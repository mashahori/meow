import { z } from 'zod';

const amountPattern = /^(?:0|[1-9]\d{0,9})$/;

export function createExpenseFormSchema(t: (text: string) => string) {
  return z.object({
    categoryId: z.string().min(1, t('Select a category')),
    amount: z
      .string()
      .regex(amountPattern, t('Enter a whole amount'))
      .refine((value) => Number(value) > 0, t('Amount must be greater than zero')),
    spentAt: z.string().date(),
    note: z.string().trim().max(200, t('Maximum 200 characters')),
  });
}
