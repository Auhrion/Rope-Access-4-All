import { db } from "./db";
import { 
  admins, cities, services, contractors, landingPages, assignments, leads,
  type Admin, type City, type Service, type Contractor, type LandingPage, type Assignment, type Lead,
  type InsertAdmin, type InsertCity, type InsertService, type InsertContractor, type InsertLandingPage, type InsertAssignment, type InsertLead
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Admin Auth
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  getAdmin(id: number): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;

  // Public Getters
  getCities(): Promise<City[]>;
  getServices(): Promise<Service[]>;
  getLandingPage(citySlug: string, serviceSlug: string): Promise<(LandingPage & { city: City; service: Service }) | undefined>;
  
  // Leads
  createLead(lead: InsertLead): Promise<Lead>;
  getLeads(): Promise<(Lead & { landingPage: LandingPage & { city: City; service: Service } })[]>;
  updateLeadStatus(id: number, status: string): Promise<Lead>;
  getLeadsStats(): Promise<{ leadsToday: number; leadsWeek: number }>;

  // Contractors
  getContractors(): Promise<Contractor[]>;
  createContractor(contractor: InsertContractor): Promise<Contractor>;
  updateContractor(id: number, updates: Partial<InsertContractor>): Promise<Contractor>;
  getActiveContractorsCount(): Promise<number>;

  // Assignments
  getAssignments(): Promise<(Assignment & { contractor: Contractor; landingPage: LandingPage & { city: City; service: Service } })[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  getActiveAssignment(landingPageId: number): Promise<(Assignment & { contractor: Contractor }) | undefined>;

  // Seeding/Admin helpers
  createCity(city: InsertCity): Promise<City>;
  createService(service: InsertService): Promise<Service>;
  createLandingPage(page: InsertLandingPage): Promise<LandingPage>;
}

export class DatabaseStorage implements IStorage {
  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    return admin;
  }

  async getAdmin(id: number): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin;
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const [admin] = await db.insert(admins).values(insertAdmin).returning();
    return admin;
  }

  async getCities(): Promise<City[]> {
    return await db.select().from(cities);
  }

  async getServices(): Promise<Service[]> {
    return await db.select().from(services);
  }

  async getLandingPage(citySlug: string, serviceSlug: string): Promise<(LandingPage & { city: City; service: Service }) | undefined> {
    const [city] = await db.select().from(cities).where(eq(cities.slug, citySlug));
    const [service] = await db.select().from(services).where(eq(services.slug, serviceSlug));
    
    if (!city || !service) return undefined;

    const [page] = await db.select()
      .from(landingPages)
      .where(and(
        eq(landingPages.cityId, city.id),
        eq(landingPages.serviceId, service.id)
      ));
    
    if (!page) return undefined;

    return { ...page, city, service };
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }

  async getLeads(): Promise<(Lead & { landingPage: LandingPage & { city: City; service: Service } })[]> {
    const results = await db.query.leads.findMany({
        orderBy: [desc(leads.createdAt)],
        with: {
            landingPage: {
                with: {
                    city: true,
                    service: true
                }
            }
        }
    });
    return results;
  }

  async updateLeadStatus(id: number, status: string): Promise<Lead> {
    const [updated] = await db.update(leads)
      .set({ status })
      .where(eq(leads.id, id))
      .returning();
    return updated;
  }

  async getLeadsStats(): Promise<{ leadsToday: number; leadsWeek: number }> {
    const now = new Date();
    const today = new Date(now.setHours(0, 0, 0, 0));
    const lastWeek = new Date(now.setDate(now.getDate() - 7));

    const [todayCount] = await db.select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(sql`${leads.createdAt} >= ${today.toISOString()}`);

    const [weekCount] = await db.select({ count: sql<number>`count(*)` })
        .from(leads)
        .where(sql`${leads.createdAt} >= ${lastWeek.toISOString()}`);

    return {
        leadsToday: Number(todayCount?.count || 0),
        leadsWeek: Number(weekCount?.count || 0)
    };
  }

  async getContractors(): Promise<Contractor[]> {
    return await db.select().from(contractors);
  }

  async createContractor(contractor: InsertContractor): Promise<Contractor> {
    const [newContractor] = await db.insert(contractors).values(contractor).returning();
    return newContractor;
  }

  async updateContractor(id: number, updates: Partial<InsertContractor>): Promise<Contractor> {
    const [updated] = await db.update(contractors)
      .set(updates)
      .where(eq(contractors.id, id))
      .returning();
    return updated;
  }

  async getActiveContractorsCount(): Promise<number> {
    const [count] = await db.select({ count: sql<number>`count(*)` })
      .from(contractors)
      .where(eq(contractors.active, true));
    return Number(count?.count || 0);
  }

  async getAssignments(): Promise<(Assignment & { contractor: Contractor; landingPage: LandingPage & { city: City; service: Service } })[]> {
    return await db.query.assignments.findMany({
        with: {
            contractor: true,
            landingPage: {
                with: {
                    city: true,
                    service: true
                }
            }
        }
    });
  }

  async createAssignment(assignment: InsertAssignment): Promise<Assignment> {
    const [newAssignment] = await db.insert(assignments).values(assignment).returning();
    return newAssignment;
  }

  async getActiveAssignment(landingPageId: number): Promise<(Assignment & { contractor: Contractor }) | undefined> {
     const result = await db.query.assignments.findFirst({
        where: and(
            eq(assignments.landingPageId, landingPageId),
            eq(assignments.status, 'active')
        ),
        with: {
            contractor: true
        }
     });
     return result;
  }

  // Seeding helpers
  async createCity(city: InsertCity): Promise<City> {
    const [newCity] = await db.insert(cities).values(city).returning();
    return newCity;
  }
  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }
  async createLandingPage(page: InsertLandingPage): Promise<LandingPage> {
    const [newPage] = await db.insert(landingPages).values(page).returning();
    return newPage;
  }
}

export const storage = new DatabaseStorage();
