import { Router } from 'express';
import { listRecent, remove, update } from '../controllers/expense.controller';
import { requireAuth } from '../middleware/require-auth';

const router = Router();

/**
 * @openapi
 * /api/expenses:
 *   get:
 *     tags: [Expenses]
 *     summary: Получить последние расходы пользователя из всех бюджетов
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *     responses:
 *       '200': { description: Расходы по убыванию даты с метаданными пагинации }
 *       '400': { description: Некорректные параметры пагинации }
 *       '401': { description: Требуется авторизация }
 * /api/expenses/{expenseId}:
 *   parameters:
 *     - in: path
 *       name: expenseId
 *       required: true
 *       schema: { type: string, format: uuid }
 *   patch:
 *     tags: [Expenses]
 *     summary: Изменить расход
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               categoryId: { type: string, format: uuid }
 *               amount: { type: string, pattern: '^(?:0|[1-9]\d{0,9})$' }
 *               spentAt: { type: string, format: date }
 *               note: { type: string, nullable: true, maxLength: 200 }
 *     responses:
 *       '200': { description: Расход обновлён }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Расход или категория не найдены }
 *   delete:
 *     tags: [Expenses]
 *     summary: Удалить расход
 *     responses:
 *       '204': { description: Расход удалён }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Расход не найден }
 */
router.use(requireAuth);

router.get('/', listRecent);
router.patch('/:expenseId', update);
router.delete('/:expenseId', remove);

export default router;
