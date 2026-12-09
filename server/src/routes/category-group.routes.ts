import { Router } from "express";
import { list } from "../controllers/category-group.controller";
import { requireAuth } from "../middleware/require-auth";

const router = Router();

/**
 * @openapi
 * /api/category-groups:
 *   get:
 *     tags: [Categories]
 *     summary: Получить справочник групп категорий
 *     responses:
 *       '200': { description: Список групп, отсортированный по sortOrder }
 *       '401': { description: Требуется авторизация }
 */
router.use(requireAuth);

router.get("/", list);

export default router;
