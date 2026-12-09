import { Router } from "express";
import {
  completePasswordReset,
  forgotPassword,
  login,
  logout,
  me,
  register,
} from "../controllers/auth.controller";
import { requireAuth } from "../middleware/require-auth";
import { passwordResetLimiter } from "../middleware/password-reset-limiter";

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Регистрация пользователя
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *     responses:
 *       '201': { description: Пользователь создан }
 *       '400': { description: Некорректные данные }
 *       '409': { description: Email уже зарегистрирован }
 * /api/auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Вход и создание сессии
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 1 }
 *     responses:
 *       '200': { description: Вход выполнен; сервер устанавливает cookie sid }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Неверный email или пароль }
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Запросить ссылку для сброса пароля
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       '200': { description: Запрос принят }
 *       '400': { description: Некорректные данные }
 *       '429': { description: Превышен лимит запросов }
 * /api/auth/reset-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Сменить пароль по одноразовому токену
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token: { type: string, minLength: 43, maxLength: 43 }
 *               password: { type: string, minLength: 8 }
 *     responses:
 *       '204': { description: Пароль изменён }
 *       '400': { description: Некорректные данные }
 *       '401': { description: Токен недействителен или просрочен }
 *       '429': { description: Превышен лимит запросов }
 * /api/auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Получить текущего пользователя
 *     responses:
 *       '200': { description: Данные текущего пользователя }
 *       '401': { description: Требуется авторизация }
 * /api/auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Завершить текущую сессию
 *     responses:
 *       '204': { description: Сессия завершена }
 *       '401': { description: Требуется авторизация }
 */
const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password", passwordResetLimiter, completePasswordReset);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, me);

export default router;
