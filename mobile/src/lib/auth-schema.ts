import { z } from 'zod';

type Translate = (text: string) => string;

export function createEmailSchema(t: Translate) {
  return z.object({ email: z.string().trim().email(t('Enter a valid email address')) });
}

export function createLoginSchema(t: Translate) {
  return createEmailSchema(t).extend({
    password: z.string().min(8, t('Password must be at least 8 characters')),
  });
}

export function createRegisterSchema(t: Translate) {
  return createLoginSchema(t)
    .extend({
      confirmPassword: z.string().min(8, t('Password must be at least 8 characters')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('Passwords must match'),
      path: ['confirmPassword'],
    });
}
