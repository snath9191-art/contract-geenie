import { pgTable, text, numeric, timestamp, uuid } from "drizzle-orm/pg-core";

export const agreementsTable = pgTable("agreements", {
  id: uuid("id").defaultRandom().primaryKey(),
  shareToken: text("share_token").notNull().unique(),
  title: text("title").notNull(),
  projectDescription: text("project_description").notNull(),
  propertyAddress: text("property_address").notNull(),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  paymentTerms: text("payment_terms").notNull(),
  homeownerName: text("homeowner_name").notNull(),
  homeownerEmail: text("homeowner_email").notNull(),
  homeownerSignature: text("homeowner_signature").notNull(),
  homeownerSignedAt: timestamp("homeowner_signed_at", { withTimezone: true }).notNull().defaultNow(),
  contractorName: text("contractor_name").notNull(),
  contractorEmail: text("contractor_email").notNull(),
  contractorSignature: text("contractor_signature"),
  contractorSignedAt: timestamp("contractor_signed_at", { withTimezone: true }),
  status: text("status").notNull().default("pending_contractor"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AgreementRow = typeof agreementsTable.$inferSelect;
export type NewAgreementRow = typeof agreementsTable.$inferInsert;
