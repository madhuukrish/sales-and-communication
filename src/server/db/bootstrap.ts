import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import type { AppDatabase } from "./index";
import * as schema from "./schema";
import {
  DEFAULT_BUSINESS_HOURS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "./seed-data";

export const INIT_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  phone text,
  company_name text,
  role text NOT NULL DEFAULT 'customer',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS users_role_status_idx ON users (role, status);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Consulting',
  short_description text NOT NULL,
  description text NOT NULL,
  deliverables text NOT NULL DEFAULT '[]',
  duration_minutes integer NOT NULL,
  price_cents integer,
  currency text NOT NULL DEFAULT 'USD',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS services_active_sort_idx ON services (is_active, sort_order);

CREATE TABLE IF NOT EXISTS business_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL UNIQUE,
  start_time text NOT NULL,
  end_time text NOT NULL,
  is_open boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS blocked_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blocked_date text NOT NULL,
  start_time text,
  end_time text,
  reason text NOT NULL DEFAULT 'Unavailable',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  scheduled_start timestamptz NOT NULL,
  scheduled_end timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'UTC',
  status text NOT NULL DEFAULT 'pending',
  customer_notes text,
  admin_notes text,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS appointments_start_status_idx ON appointments (scheduled_start, status);
CREATE INDEX IF NOT EXISTS appointments_customer_idx ON appointments (customer_id, scheduled_start);

CREATE TABLE IF NOT EXISTS customer_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_id uuid REFERENCES users(id) ON DELETE SET NULL,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customer_notes_customer_idx ON customer_notes (customer_id);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  company text,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  customer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_inquiries_status_idx ON contact_inquiries (status, created_at);

CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  metadata text NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at);
`;

export async function ensureSchemaAndSeed(params: {
  execSql: (sqlText: string) => Promise<void>;
  db: AppDatabase;
  forceSeed?: boolean;
}) {
  await params.execSql(INIT_SCHEMA_SQL);

  const shouldSeed =
    params.forceSeed === true || process.env.AUTO_SEED_DEMO !== "false";
  if (!shouldSeed) return;

  const { db } = params;

  const [existingHours] = await db.select({ value: count() }).from(schema.businessHours);
  if ((existingHours?.value ?? 0) === 0) {
    await db.insert(schema.businessHours).values(DEFAULT_BUSINESS_HOURS).onConflictDoNothing();
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db
      .insert(schema.appSettings)
      .values({ key, value })
      .onConflictDoNothing();
  }

  const [existingServices] = await db.select({ value: count() }).from(schema.services);
  if ((existingServices?.value ?? 0) === 0) {
    await db.insert(schema.services).values(DEFAULT_SERVICES).onConflictDoNothing();
  }

  const [existingUsers] = await db.select({ value: count() }).from(schema.users);
  if ((existingUsers?.value ?? 0) === 0) {
    const adminEmail = (
      process.env.ADMIN_SEED_EMAIL || "admin@salesandcommunication.local"
    ).toLowerCase();
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || "Admin123!";
    const adminHash = await bcrypt.hash(adminPassword, 10);
    const customerHash = await bcrypt.hash("Customer123!", 10);

    const [admin] = await db
      .insert(schema.users)
      .values({
        fullName: "Aarav Mehta (Admin)",
        email: adminEmail,
        passwordHash: adminHash,
        phone: "+1 (555) 234-5678",
        companyName: "Sales and Communication",
        role: "admin",
        status: "active",
      })
      .returning();

    const demoCustomers = await db
      .insert(schema.users)
      .values([
        {
          fullName: "Priya Nair",
          email: "priya@northstarlogistics.local",
          passwordHash: customerHash,
          phone: "+1 (555) 301-4421",
          companyName: "Northstar Logistics",
          role: "customer",
          status: "active",
        },
        {
          fullName: "Daniel Brooks",
          email: "daniel@crestlinesoftware.local",
          passwordHash: customerHash,
          phone: "+1 (555) 812-9040",
          companyName: "Crestline Software",
          role: "customer",
          status: "active",
        },
        {
          fullName: "Meera Kapoor",
          email: "meera@meridianadvisory.local",
          passwordHash: customerHash,
          phone: "+1 (555) 440-1182",
          companyName: "Meridian Advisory",
          role: "customer",
          status: "active",
        },
        {
          fullName: "Lucas Bennett",
          email: "lucas@harborfreighttech.local",
          passwordHash: customerHash,
          phone: "+1 (555) 622-3391",
          companyName: "Harbor Tech",
          role: "customer",
          status: "lead",
        },
      ])
      .returning();

    const allServices = await db.select().from(schema.services);
    const svc1 = allServices[0];
    const svc2 = allServices[1] ?? svc1;
    const svc3 = allServices[2] ?? svc1;

    if (svc1 && demoCustomers.length >= 3) {
      const nextDate = (daysAhead: number, hourUtc: number) => {
        const d = new Date();
        d.setUTCDate(d.getUTCDate() + daysAhead);
        // Push weekends to Monday
        const day = d.getUTCDay();
        if (day === 0) d.setUTCDate(d.getUTCDate() + 1);
        if (day === 6) d.setUTCDate(d.getUTCDate() + 2);
        d.setUTCHours(hourUtc, 0, 0, 0);
        return d;
      };

      const appt1Start = nextDate(1, 10);
      const appt2Start = nextDate(2, 14);
      const appt3Start = nextDate(3, 11);
      const pastStart = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
      pastStart.setUTCHours(13, 0, 0, 0);

      await db.insert(schema.appointments).values([
        {
          customerId: demoCustomers[0].id,
          serviceId: svc1.id,
          scheduledStart: appt1Start,
          scheduledEnd: new Date(appt1Start.getTime() + svc1.durationMinutes * 60_000),
          timezone: "UTC",
          status: "confirmed",
          customerNotes: "Looking to align our Q2 enterprise discovery framework.",
          adminNotes: "Prepare sample discovery scorecard.",
          createdBy: admin?.id ?? null,
        },
        {
          customerId: demoCustomers[1].id,
          serviceId: svc2.id,
          scheduledStart: appt2Start,
          scheduledEnd: new Date(appt2Start.getTime() + svc2.durationMinutes * 60_000),
          timezone: "UTC",
          status: "pending",
          customerNotes: "Executive pitch review for upcoming investor presentation.",
          createdBy: demoCustomers[1].id,
        },
        {
          customerId: demoCustomers[2].id,
          serviceId: svc3.id,
          scheduledStart: appt3Start,
          scheduledEnd: new Date(appt3Start.getTime() + svc3.durationMinutes * 60_000),
          timezone: "UTC",
          status: "confirmed",
          customerNotes: "Follow-up coaching workshop for 8 team leads.",
          createdBy: admin?.id ?? null,
        },
        {
          customerId: demoCustomers[0].id,
          serviceId: svc2.id,
          scheduledStart: pastStart,
          scheduledEnd: new Date(pastStart.getTime() + svc2.durationMinutes * 60_000),
          timezone: "UTC",
          status: "completed",
          customerNotes: "Initial messaging audit.",
          adminNotes: "Delivered summary deck and recommended 3 follow-up sessions.",
          createdBy: admin?.id ?? null,
        },
      ]);

      if (admin) {
        await db.insert(schema.customerNotes).values([
          {
            customerId: demoCustomers[0].id,
            authorId: admin.id,
            note: "Strong expansion potential — team of 18 AEs interested in quarterly enablement retainer.",
          },
          {
            customerId: demoCustomers[1].id,
            authorId: admin.id,
            note: "Series A founder preparing key enterprise narrative ahead of annual summit.",
          },
        ]);
      }

      const [existingInquiries] = await db
        .select({ value: count() })
        .from(schema.contactInquiries);
      if ((existingInquiries?.value ?? 0) === 0) {
        await db.insert(schema.contactInquiries).values([
          {
            name: "Sofia Alvarez",
            email: "sofia@brightpath.example",
            phone: "+1 (555) 709-2210",
            company: "BrightPath Health",
            subject: "Team sales communication workshop",
            message:
              "We have a 12-person regional sales team and would love to discuss a two-day workshop focused on consultative discovery and objection handling.",
            status: "new",
          },
          {
            name: "Lucas Bennett",
            email: "lucas@harborfreighttech.local",
            phone: "+1 (555) 622-3391",
            company: "Harbor Tech",
            subject: "Executive pitch coaching inquiry",
            message:
              "Preparing for two major enterprise renewals next month and looking for focused presentation coaching.",
            status: "in_progress",
            customerId: demoCustomers[3].id,
          },
        ]);
      }
    }

    if (admin) {
      await db
        .select({ id: schema.users.id })
        .from(schema.users)
        .where(eq(schema.users.id, admin.id));
    }
  }
}
