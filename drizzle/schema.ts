import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).notNull().unique(),
  password: varchar("password", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Clientes do programa de indicações
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  barber: mysqlEnum("barber", ["Hierro", "Cau\u00ea", "Ariel", "Leandro"]),
  totalPoints: int("totalPoints").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Indicações realizadas
 */
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // Cliente que indicou
  referredName: varchar("referredName", { length: 255 }).notNull(), // Nome do amigo indicado
  referredEmail: varchar("referredEmail", { length: 320 }),
  referredPhone: varchar("referredPhone", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["pending", "converted"]).default("pending").notNull(), // pending = apenas indicação, converted = virou assinatura
  pointsAwarded: int("pointsAwarded").default(10).notNull(), // Pontos da indicação (10)
  conversionPointsAwarded: int("conversionPointsAwarded").default(0).notNull(), // Pontos da conversão (10 quando convertido)
  convertedToVisit: boolean("convertedToVisit").default(false).notNull(), // Indicado visitou a barbearia
  convertedToVisitAt: timestamp("convertedToVisitAt"), // Data da visita
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  convertedAt: timestamp("convertedAt"), // Data da conversão ao Clube
  contactedAt: timestamp("contactedAt"), // Data em que o indicado foi contatado
  contactNotes: text("contactNotes"), // Observações sobre o contato (resultado da conversa)
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * Histórico de pontuação detalhado
 */
export const pointsHistory = mysqlTable("pointsHistory", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  referralId: int("referralId"), // Referência à indicação relacionada
  points: int("points").notNull(),
  type: mysqlEnum("type", ["referral", "conversion"]).notNull(), // referral = ganhou por indicar, conversion = ganhou porque indicado assinou
  description: text("description").notNull(), // Ex: "Ganhou 10 pts por indicar João"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointsHistory = typeof pointsHistory.$inferSelect;
export type InsertPointsHistory = typeof pointsHistory.$inferInsert;

/**
 * Leads comerciais - Interessados em adquirir o sistema
 */
export const commercialLeads = mysqlTable("commercialLeads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  barbershopName: varchar("barbershopName", { length: 255 }).notNull(),
  message: text("message"), // Mensagem opcional do interessado
  status: mysqlEnum("status", ["pending", "contacted", "converted", "rejected"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CommercialLead = typeof commercialLeads.$inferSelect;
export type InsertCommercialLead = typeof commercialLeads.$inferInsert;
