import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);
const PgSession = connectPg(session);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePassword(stored: string, supplied: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session setup
  app.use(
    session({
      store: new PgSession({ pool, createTableIfMissing: true }),
      secret: process.env.SESSION_SECRET || "default_secret",
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 }, // 30 days
    })
  );

  // Helper middleware for auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Auth Routes
  app.post(api.auth.login.path, async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const admin = await storage.getAdminByEmail(email);
    
    if (!admin || !(await comparePassword(admin.passwordHash, password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    req.session.adminId = admin.id;
    res.json({ message: "Logged in" });
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ message: "Unauthorized" });
    const admin = await storage.getAdmin(req.session.adminId);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    res.json(admin);
  });

  // Public Routes
  app.get(api.public.cities.path, async (req, res) => {
    const cities = await storage.getCities();
    res.json(cities);
  });

  app.get(api.public.services.path, async (req, res) => {
    const services = await storage.getServices();
    res.json(services);
  });

  app.get(api.public.landingPage.path, async (req, res) => {
    const { citySlug, serviceSlug } = req.params;
    const page = await storage.getLandingPage(citySlug, serviceSlug);
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  });

  app.post(api.public.createLead.path, async (req, res) => {
    try {
      const input = api.public.createLead.input.parse(req.body);
      const lead = await storage.createLead(input);
      
      // Notify Contractor Logic
      const assignment = await storage.getActiveAssignment(lead.landingPageId);
      if (assignment) {
        console.log(`[Notification] Sending email to contractor ${assignment.contractor.email} about new lead: ${lead.name}`);
        // If Resend API key exists, send email here
        if (process.env.RESEND_API_KEY) {
             // await resend.emails.send(...)
        }
      } else {
        console.log(`[Notification] No active contractor for page ${lead.landingPageId}. Lead stored for admin.`);
      }

      res.status(201).json(lead);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Admin Routes
  app.get(api.admin.dashboard.path, requireAuth, async (req, res) => {
    const stats = await storage.getLeadsStats();
    const activeContractors = await storage.getActiveContractorsCount();
    res.json({ ...stats, activeContractors });
  });

  app.get(api.admin.contractors.list.path, requireAuth, async (req, res) => {
    const list = await storage.getContractors();
    res.json(list);
  });

  app.post(api.admin.contractors.create.path, requireAuth, async (req, res) => {
    const input = api.admin.contractors.create.input.parse(req.body);
    const contractor = await storage.createContractor(input);
    res.status(201).json(contractor);
  });

  app.put(api.admin.contractors.update.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.admin.contractors.update.input.parse(req.body);
    const contractor = await storage.updateContractor(id, input);
    res.json(contractor);
  });

  app.get(api.admin.leads.list.path, requireAuth, async (req, res) => {
    const list = await storage.getLeads();
    res.json(list);
  });

  app.put(api.admin.leads.update.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const status = req.body.status;
    const lead = await storage.updateLeadStatus(id, status);
    res.json(lead);
  });

  app.get(api.admin.assignments.list.path, requireAuth, async (req, res) => {
      const list = await storage.getAssignments();
      res.json(list);
  });

  app.post(api.admin.assignments.create.path, requireAuth, async (req, res) => {
      const input = api.admin.assignments.create.input.parse(req.body);
      const assignment = await storage.createAssignment(input);
      res.status(201).json(assignment);
  });

  // Seeding
  await seedData();

  return httpServer;
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

async function seedData() {
  const cities = await storage.getCities();
  if (cities.length === 0) {
    console.log("Seeding data...");
    
    // Admin
    const pwd = await hashPassword("admin123");
    await storage.createAdmin({ email: "admin@example.com", passwordHash: pwd });

    // Cities
    const milan = await storage.createCity({ name: "Milan", slug: "milan", region: "Lombardy", country: "Italy", imageUrl: "https://images.unsplash.com/photo-1517534606709-a4176882c219" });
    const turin = await storage.createCity({ name: "Turin", slug: "turin", region: "Piedmont", country: "Italy", imageUrl: "https://images.unsplash.com/photo-1596489354085-f5383505c865" });
    const lugano = await storage.createCity({ name: "Lugano", slug: "lugano", region: "Ticino", country: "Switzerland", imageUrl: "https://images.unsplash.com/photo-1582283925008-015843472c21" });

    // Services
    const inspection = await storage.createService({ name: "Inspection", slug: "inspection", description: "Visual and NDT inspection of high-rise structures.", icon: "Search" });
    const repair = await storage.createService({ name: "Facade Repair", slug: "facade-repair", description: "Concrete and masonry repair at height.", icon: "Hammer" });
    const cleaning = await storage.createService({ name: "Window Cleaning", slug: "window-cleaning", description: "Professional rope access window cleaning.", icon: "Spray" });
    const signage = await storage.createService({ name: "Signage Install", slug: "signage-install", description: "Installation and removal of banners and signs.", icon: "Type" });

    // Landing Pages (Milan)
    await storage.createLandingPage({
        cityId: milan.id,
        serviceId: inspection.id,
        headline: "Professional Rope Access Inspection in Milan",
        subheadline: "Certified IRATA technicians for comprehensive structural inspections.",
        heroBullets: ["ISO 9001 Certified", "Detailed Reporting", "Rapid Mobilization"],
        contentBody: "Our Milan-based team specializes in difficult access inspections..."
    });
    
    await storage.createLandingPage({
        cityId: milan.id,
        serviceId: repair.id,
        headline: "Expert Facade Repair Services in Milan",
        subheadline: "Restore your building's exterior with minimal disruption.",
        heroBullets: ["Concrete Repair", "Masonry Restoration", "Leak Detection"],
        contentBody: "Facade repair requires precision..."
    });

    // Landing Pages (Turin)
    await storage.createLandingPage({
        cityId: turin.id,
        serviceId: cleaning.id,
        headline: "High-Rise Window Cleaning in Turin",
        subheadline: "Crystal clear views for your commercial property.",
        heroBullets: ["Streak-Free Guarantee", "Eco-Friendly Products", "Licensed & Insured"],
        contentBody: "Turin's premier window cleaning service..."
    });

    // Contractor
    const contractor = await storage.createContractor({
        companyName: "Milan Vertical Solutions",
        contactName: "Mario Rossi",
        email: "mario@milanvertical.com",
        phone: "+39 02 1234567",
        website: "www.milanvertical.com",
        notes: "Demo contractor"
    });

    // Assignment (Milan Inspection -> Mario)
    // Need to get the landing page ID first
    const page = await storage.getLandingPage("milan", "inspection");
    if (page) {
        await storage.createAssignment({
            landingPageId: page.id,
            contractorId: contractor.id,
            monthlyFee: 50000, // 500.00
            status: 'active'
        });
    }

    console.log("Seeding complete.");
  }
}
