import { z } from 'zod';
import { 
  insertAdminSchema, 
  insertCitySchema, 
  insertServiceSchema, 
  insertContractorSchema, 
  insertLandingPageSchema, 
  insertAssignmentSchema, 
  insertLeadSchema,
  admins,
  cities,
  services,
  contractors,
  landingPages,
  assignments,
  leads
} from './schema';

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
};

// Login Schema
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: loginSchema,
      responses: {
        200: z.object({ message: z.string() }), // Session cookie handled by express
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof admins.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  public: {
    cities: {
      method: 'GET' as const,
      path: '/api/cities',
      responses: {
        200: z.array(z.custom<typeof cities.$inferSelect>()),
      },
    },
    services: {
      method: 'GET' as const,
      path: '/api/services',
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    },
    landingPage: {
      method: 'GET' as const,
      path: '/api/landing-page/:citySlug/:serviceSlug',
      responses: {
        200: z.custom<typeof landingPages.$inferSelect & { city: typeof cities.$inferSelect; service: typeof services.$inferSelect }>(),
        404: errorSchemas.notFound,
      },
    },
    createLead: {
      method: 'POST' as const,
      path: '/api/leads',
      input: insertLeadSchema,
      responses: {
        201: z.custom<typeof leads.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  admin: {
    dashboard: {
      method: 'GET' as const,
      path: '/api/admin/stats',
      responses: {
        200: z.object({
          leadsToday: z.number(),
          leadsWeek: z.number(),
          activeContractors: z.number(),
        }),
      },
    },
    contractors: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/contractors',
        responses: { 200: z.array(z.custom<typeof contractors.$inferSelect>()) },
      },
      create: {
        method: 'POST' as const,
        path: '/api/admin/contractors',
        input: insertContractorSchema,
        responses: { 201: z.custom<typeof contractors.$inferSelect>() },
      },
      update: {
        method: 'PUT' as const,
        path: '/api/admin/contractors/:id',
        input: insertContractorSchema.partial(),
        responses: { 200: z.custom<typeof contractors.$inferSelect>() },
      },
    },
    leads: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/leads',
        responses: { 200: z.array(z.custom<typeof leads.$inferSelect & { landingPage: typeof landingPages.$inferSelect & { city: typeof cities.$inferSelect; service: typeof services.$inferSelect } }>()) },
      },
      update: {
        method: 'PUT' as const,
        path: '/api/admin/leads/:id',
        input: z.object({ status: z.string() }),
        responses: { 200: z.custom<typeof leads.$inferSelect>() },
      },
    },
    assignments: {
        list: {
            method: 'GET' as const,
            path: '/api/admin/assignments',
            responses: { 200: z.array(z.custom<typeof assignments.$inferSelect & { contractor: typeof contractors.$inferSelect; landingPage: typeof landingPages.$inferSelect & { city: typeof cities.$inferSelect; service: typeof services.$inferSelect } }>()) },
        },
        create: {
            method: 'POST' as const,
            path: '/api/admin/assignments',
            input: insertAssignmentSchema,
            responses: { 201: z.custom<typeof assignments.$inferSelect>() },
        },
    }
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
