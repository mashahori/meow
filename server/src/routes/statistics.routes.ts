import { Router } from 'express';
import { getMonthly } from '../controllers/statistics.controller';
import { requireAuth } from '../middleware/require-auth';

const router = Router();

/**
 * @openapi
 * /api/statistics:
 *   get:
 *     tags: [Statistics]
 *     summary: Получить статистику расходов за месяц
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         description: Календарный месяц в формате YYYY-MM
 *         schema:
 *           type: string
 *           pattern: '^\d{4}-\d{2}$'
 *           example: 2026-11
 *     responses:
 *       '200': { description: Статистика сгруппирована по валютам бюджета }
 *       '400': { description: Некорректный формат месяца }
 *       '401': { description: Требуется авторизация }
 */
router.use(requireAuth);

router.get('/', getMonthly);

export default router;
