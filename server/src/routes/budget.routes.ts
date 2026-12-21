import { Router } from "express";
import {
  activate,
  archive,
  clone,
  create,
  deactivate,
  getActive,
  getOne,
  list,
  remove,
  setActive,
  unarchive,
  update,
} from "../controllers/budget.controller";
import {
  create as createCategory,
  list as listCategories,
} from "../controllers/category.controller";
import {
  create as createExpense,
  listByBudget as listExpenses,
} from "../controllers/expense.controller";
import { requireAuth } from "../middleware/require-auth";
import { requireBudgetOwner } from "../middleware/require-budget-owner";

/**
 * @openapi
 * /api/budgets:
 *   get:
 *     tags: [Budgets]
 *     summary: Получить бюджеты пользователя
 *     responses:
 *       '200': { description: Список бюджетов }
 *       '401': { description: Требуется авторизация }
 *   post:
 *     tags: [Budgets]
 *     summary: Создать бюджет
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, startDate, endDate, initialAmount, currency]
 *             properties:
 *               name: { type: string, maxLength: 100 }
 *               startDate: { type: string, format: date }
 *               endDate: { type: string, format: date }
 *               initialAmount: { type: number, minimum: 1 }
 *               currency: { type: string, enum: [RUB, USD, EUR, KZT] }
 *     responses:
 *       '201': { description: Бюджет создан }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Требуется авторизация }
 * /api/budgets/active:
 *   get:
 *     tags: [Budgets]
 *     summary: Получить последний активированный бюджет
 *     responses:
 *       '200': { description: Активный бюджет или null }
 *       '401': { description: Требуется авторизация }
 *   put:
 *     tags: [Budgets]
 *     summary: Установить активный бюджет
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [budgetId]
 *             properties:
 *               budgetId: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Бюджет активирован }
 *       '400': { description: Некорректный UUID }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *       '409': { description: Архивный бюджет нельзя активировать }
 * /api/budgets/{budgetId}:
 *   parameters:
 *     - in: path
 *       name: budgetId
 *       required: true
 *       schema: { type: string, format: uuid }
 *   get:
 *     tags: [Budgets]
 *     summary: Получить бюджет и его категории
 *     responses:
 *       '200': { description: Данные бюджета }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *   patch:
 *     tags: [Budgets]
 *     summary: Изменить бюджет
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, maxLength: 100 }
 *               startDate: { type: string, format: date }
 *               endDate: { type: string, format: date }
 *               initialAmount: { type: number, minimum: 1 }
 *               currency: { type: string, enum: [RUB, USD, EUR, KZT] }
 *     responses:
 *       '200': { description: Бюджет обновлён }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *   delete:
 *     tags: [Budgets]
 *     summary: Удалить бюджет вместе с категориями и расходами
 *     responses:
 *       '204': { description: Бюджет удалён }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 * /api/budgets/{budgetId}/categories:
 *   parameters:
 *     - in: path
 *       name: budgetId
 *       required: true
 *       schema: { type: string, format: uuid }
 *   get:
 *     tags: [Categories]
 *     summary: Получить категории бюджета
 *     responses:
 *       '200': { description: Список категорий }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *   post:
 *     tags: [Categories]
 *     summary: Создать категорию в бюджете
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, plannedAmount]
 *             properties:
 *               name: { type: string, maxLength: 100 }
 *               plannedAmount: { type: string, pattern: '^(?:0|[1-9]\d{0,9})$' }
 *               groupSlug: { type: string, nullable: true }
 *     responses:
 *       '201': { description: Категория создана }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *       '409': { description: Категория с таким названием уже существует }
 * /api/budgets/{budgetId}/expenses:
 *   parameters:
 *     - in: path
 *       name: budgetId
 *       required: true
 *       schema: { type: string, format: uuid }
 *   get:
 *     tags: [Expenses]
 *     summary: Получить расходы бюджета
 *     responses:
 *       '200': { description: Список расходов }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *   post:
 *     tags: [Expenses]
 *     summary: Создать расход
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [categoryId, amount, spentAt]
 *             properties:
 *               categoryId: { type: string, format: uuid }
 *               amount: { type: string, pattern: '^(?:0|[1-9]\d{0,9})$' }
 *               spentAt: { type: string, format: date }
 *               note: { type: string, maxLength: 200 }
 *     responses:
 *       '201': { description: Расход создан }
 *       '400': { description: Некорректные данные или дата вне периода бюджета }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет или категория не найдены }
 * /api/budgets/{budgetId}/archive:
 *   post:
 *     tags: [Budgets]
 *     summary: Архивировать бюджет
 *     parameters:
 *       - in: path
 *         name: budgetId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Бюджет архивирован }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 * /api/budgets/{budgetId}/unarchive:
 *   post:
 *     tags: [Budgets]
 *     summary: Вернуть бюджет из архива
 *     parameters:
 *       - in: path
 *         name: budgetId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Бюджет восстановлен }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 * /api/budgets/{budgetId}/clone:
 *   post:
 *     tags: [Budgets]
 *     summary: Клонировать бюджет и его категории
 *     parameters:
 *       - in: path
 *         name: budgetId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '201': { description: Копия бюджета создана }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 * /api/budgets/{budgetId}/activate:
 *   post:
 *     tags: [Budgets]
 *     summary: Активировать бюджет
 *     parameters:
 *       - in: path
 *         name: budgetId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Бюджет активирован }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 *       '409': { description: Архивный бюджет нельзя активировать }
 * /api/budgets/{budgetId}/deactivate:
 *   post:
 *     tags: [Budgets]
 *     summary: Деактивировать бюджет
 *     parameters:
 *       - in: path
 *         name: budgetId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Бюджет деактивирован }
 *       '401': { description: Требуется авторизация }
 *       '404': { description: Бюджет не найден }
 */
const router = Router();

router.use(requireAuth);

router.get("/", list);
router.post("/", create);
router.get("/active", getActive);
router.put("/active", setActive);
router.get("/:budgetId/categories", requireBudgetOwner, listCategories);
router.post("/:budgetId/categories", requireBudgetOwner, createCategory);
router.get("/:budgetId/expenses", requireBudgetOwner, listExpenses);
router.post("/:budgetId/expenses", requireBudgetOwner, createExpense);
router.post("/:budgetId/activate", requireBudgetOwner, activate);
router.post("/:budgetId/deactivate", requireBudgetOwner, deactivate);
router.post("/:budgetId/archive", requireBudgetOwner, archive);
router.post("/:budgetId/clone", requireBudgetOwner, clone);
router.post("/:budgetId/unarchive", requireBudgetOwner, unarchive);
router.get("/:budgetId", requireBudgetOwner, getOne);
router.patch("/:budgetId", requireBudgetOwner, update);
router.delete("/:budgetId", requireBudgetOwner, remove);

export default router;
