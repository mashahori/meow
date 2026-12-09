import { Router } from 'express';
import { remove, update } from '../controllers/category.controller';
import { listByCategory as listExpenses } from '../controllers/expense.controller';
import { requireAuth } from '../middleware/require-auth';

const router = Router();

/**
 * @openapi
 * /api/categories/{categoryId}/expenses:
 *   get:
 *     tags: [Expenses]
 *     summary: Получить расходы категории
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Расходы категории }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Категория не найдена }
 * /api/categories/{categoryId}:
 *   parameters:
 *     - in: path
 *       name: categoryId
 *       required: true
 *       schema: { type: string, format: uuid }
 *   patch:
 *     tags: [Categories]
 *     summary: Изменить категорию
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name: { type: string, maxLength: 100 }
 *               plannedAmount: { type: string, pattern: '^(?:0|[1-9]\d{0,9})$' }
 *               groupSlug: { type: string, nullable: true }
 *     responses:
 *       '200': { description: Категория обновлена }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Категория не найдена }
 *       '409': { description: Категория с таким названием уже существует }
 *   delete:
 *     tags: [Categories]
 *     summary: Удалить категорию и её расходы
 *     responses:
 *       '204': { description: Категория удалена }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Категория не найдена }
 */
router.use(requireAuth);

router.get('/:categoryId/expenses', listExpenses);
router.patch('/:categoryId', update);
router.delete('/:categoryId', remove);

export default router;
