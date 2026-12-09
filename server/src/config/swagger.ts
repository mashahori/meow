import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Budget Planner API",
      version: "1.0.0",
      description: "API для управления бюджетами, категориями и расходами.",
    },
    servers: [{ url: "/", description: "Текущий сервер" }],
    components: {
      securitySchemes: {
        sessionCookie: {
          type: "apiKey",
          in: "cookie",
          name: "sid",
          description: "HTTP-only cookie сессии. Получите её через /api/auth/login.",
        },
      },
      schemas: {
        ApiError: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                code: { type: "string" },
                message: { type: "string" },
                details: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      field: { type: "string" },
                      message: { type: "string" },
                    },
                  },
                },
              },
              required: ["code", "message"],
            },
          },
          required: ["error"],
        },
      },
    },
    security: [{ sessionCookie: [] }],
  },
  apis: [
    path.join(__dirname, "../routes/*.js"),
    path.join(__dirname, "../routes/*.ts"),
  ],
});
