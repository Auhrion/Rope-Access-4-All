import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  region: text("region").notNull(),
  country: text("country").notNull(),
  imageUrl: text("image_url"),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon"), // Helper for UI to pick an icon
});

export const contractors = pgTable("contractors", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  website: text("website"),
  notes: text("notes"),
  active: boolean("active").default(true),
});

export const landingPages = pgTable("landing_pages", {
  id: serial("id").primaryKey(),
  cityId: integer("city_id").notNull().references(() => cities.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  headline: text("headline").notNull(),
  subheadline: text("subheadline").notNull(),
  heroBullets: jsonb("hero_bullets").$type<string[]>().default([]),
  contentBody: text("content_body"),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  landingPageId: integer("landing_page_id").notNull().references(() => landingPages.id),
  contractorId: integer("contractor_id").notNull().references(() => contractors.id),
  status: text("status").notNull().default('active'), // active, paused, overdue
  monthlyFee: integer("monthly_fee").notNull(), // in cents
  startDate: timestamp("start_date").defaultNow(),
  nextInvoiceDate: timestamp("next_invoice_date"),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  landingPageId: integer("landing_page_id").notNull().references(() => landingPages.id),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  message: text("message"),
  urgency: text("urgency").notNull(), // low, medium, emergency
  status: text("status").notNull().default('new'), // new, contacted, quoted, won, lost
  sourceIp: text("source_ip"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const citiesRelations = relations(cities, ({ many }) => ({
  landingPages: many(landingPages),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  landingPages: many(landingPages),
}));

export const contractorsRelations = relations(contractors, ({ many }) => ({
  assignments: many(assignments),
}));

export const landingPagesRelations = relations(landingPages, ({ one, many }) => ({
  city: one(cities, {
    fields: [landingPages.cityId],
    references: [cities.id],
  }),
  service: one(services, {
    fields: [landingPages.serviceId],
    references: [services.id],
  }),
  assignments: many(assignments),
  leads: many(leads),
}));

export const assignmentsRelations = relations(assignments, ({ one }) => ({
  landingPage: one(landingPages, {
    fields: [assignments.landingPageId],
    references: [landingPages.id],
  }),
  contractor: one(contractors, {
    fields: [assignments.contractorId],
    references: [contractors.id],
  }),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  landingPage: one(landingPages, {
    fields: [leads.landingPageId],
    references: [landingPages.id],
  }),
}));

// === INSERTS ===

export const insertAdminSchema = createInsertSchema(admins).omit({ id: true, createdAt: true });
export const insertCitySchema = createInsertSchema(cities).omit({ id: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertContractorSchema = createInsertSchema(contractors).omit({ id: true });
export const insertLandingPageSchema = createInsertSchema(landingPages).omit({ id: true });
export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true, startDate: true });
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, status: true });

// === TYPES ===

export type Admin = typeof admins.$inferSelect;
export type City = typeof cities.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Contractor = typeof contractors.$inferSelect;
export type LandingPage = typeof landingPages.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
export type Lead = typeof leads.$inferSelect;

export type LandingPageWithDetails = LandingPage & {
  city: City;
  service: Service;
  activeAssignment?: Assignment & { contractor: Contractor };
};
