import { z } from 'zod';
import { insertProfileSchema, insertTaskSchema, insertShopItemSchema, profiles, tasks, shopItems, userTasks, purchases } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  insufficientFunds: z.object({
    message: z.string(),
  }),
};

export const api = {
  profiles: {
    me: {
      method: 'GET' as const,
      path: '/api/profiles/me' as const,
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/profiles' as const,
      input: insertProfileSchema.pick({ username: true, bio: true }),
      responses: {
        201: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/profiles/me' as const,
      input: insertProfileSchema.partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/tasks' as const,
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect & { isCompleted: boolean }>()),
        401: errorSchemas.unauthorized,
      },
    },
    complete: {
      method: 'POST' as const,
      path: '/api/tasks/:id/complete' as const,
      responses: {
        200: z.object({ 
          message: z.string(), 
          newPoints: z.number(),
          newLevel: z.number()
        }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  shop: {
    list: {
      method: 'GET' as const,
      path: '/api/shop' as const,
      responses: {
        200: z.array(z.custom<typeof shopItems.$inferSelect & { isOwned: boolean }>()),
        401: errorSchemas.unauthorized,
      },
    },
    buy: {
      method: 'POST' as const,
      path: '/api/shop/:id/buy' as const,
      responses: {
        200: z.object({ 
          message: z.string(),
          remainingPoints: z.number() 
        }),
        400: errorSchemas.validation, // e.g., already owned, not enough points
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  leaderboard: {
    list: {
      method: 'GET' as const,
      path: '/api/leaderboard' as const,
      responses: {
        200: z.array(z.object({
          username: z.string(),
          points: z.number(),
          level: z.number(),
          title: z.string(),
          avatarFrame: z.string(),
        })),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
