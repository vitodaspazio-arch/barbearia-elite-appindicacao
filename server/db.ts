import { eq, desc, sql, isNull, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, clients, referrals, pointsHistory, commercialLeads, InsertClient, InsertReferral, InsertPointsHistory, InsertCommercialLead } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.email) {
    throw new Error("User email is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      email: user.email,
      openId: user.openId || null,
    };
    const updateSet: Record<string, unknown> = {};

    // Handle name and loginMethod as nullable
    if (user.name !== undefined) {
      const normalized = user.name ?? null;
      values.name = normalized;
      updateSet.name = normalized;
    }
    if (user.loginMethod !== undefined) {
      const normalized = user.loginMethod ?? null;
      values.loginMethod = normalized;
      updateSet.loginMethod = normalized;
    }
    // Email is required
    values.email = user.email;
    updateSet.email = user.email;



    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== CLIENTS =====

export async function createClient(data: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Verificar se já existe um cliente com esse email E telefone (para evitar duplicatas)
  // Apenas verifica se o telefone foi fornecido (campo obrigatório)
  const existing = await db.select().from(clients).where(eq(clients.phone, data.phone)).limit(1);
  
  if (existing.length > 0) {
    // Cliente já existe com esse telefone, retornar o ID existente
    return { insertId: existing[0].id };
  }
  
  // Cliente não existe, criar novo
  const result = await db.insert(clients).values(data);
  const insertId = (result as any)[0]?.insertId || (result as any).insertId;
  return { insertId: Number(insertId) };
}

export async function getAllClients() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(clients).orderBy(desc(clients.totalPoints));
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateClient(clientId: number, data: Partial<InsertClient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clients)
    .set({ 
      ...data,
      updatedAt: new Date()
    })
    .where(eq(clients.id, clientId));
}

export async function updateClientPoints(clientId: number, pointsToAdd: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clients)
    .set({ 
      totalPoints: sql`${clients.totalPoints} + ${pointsToAdd}`,
      updatedAt: new Date()
    })
    .where(eq(clients.id, clientId));
}

// ===== REFERRALS =====

export async function createReferral(data: InsertReferral) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(referrals).values(data);
  const insertId = (result as any)[0]?.insertId || (result as any).insertId;
  return { insertId: Number(insertId) };
}

export async function getReferralsByReferrer(referrerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(referrals)
    .where(eq(referrals.referrerId, referrerId))
    .orderBy(desc(referrals.createdAt));
}

export async function getReferralById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(referrals).where(eq(referrals.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function convertReferralToClub(referralId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(referrals)
    .set({ 
      status: 'converted',
      conversionPointsAwarded: 10,
      convertedAt: new Date()
    })
    .where(eq(referrals.id, referralId));
}

export async function markReferralAsVisited(referralId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Marcar como visitou
  await db.update(referrals)
    .set({ 
      convertedToVisit: true,
      convertedToVisitAt: new Date()
    })
    .where(eq(referrals.id, referralId));
  
  // Buscar a indicação para pegar o referrerId
  const referral = await getReferralById(referralId);
  if (!referral) throw new Error("Referral not found");
  
  // Adicionar 10 pontos ao cliente que indicou
  await db.update(clients)
    .set({ totalPoints: sql`${clients.totalPoints} + 10` })
    .where(eq(clients.id, referral.referrerId));
  
  // Registrar no histórico de pontos
  await db.insert(pointsHistory).values({
    clientId: referral.referrerId,
    referralId: referralId,
    points: 10,
    type: 'conversion',
    description: `Ganhou 10 pts - ${referral.referredName} visitou a barbearia`
  });
}

export async function markReferralAsContacted(referralId: number, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(referrals)
    .set({ 
      contactedAt: new Date(),
      contactNotes: notes || null
    })
    .where(eq(referrals.id, referralId));
}

export async function getAllReferrals() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(referrals).orderBy(desc(referrals.createdAt));
}

// ===== POINTS HISTORY =====

export async function createPointsHistory(data: InsertPointsHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(pointsHistory).values(data);
  return result;
}

export async function getPointsHistoryByClient(clientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(pointsHistory)
    .where(eq(pointsHistory.clientId, clientId))
    .orderBy(desc(pointsHistory.createdAt));
}

// ===== DASHBOARD STATS =====

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const allReferrals = await db.select().from(referrals);
  const totalReferrals = allReferrals.length;
  const convertedReferrals = allReferrals.filter(r => r.status === 'converted').length;
  const conversionRate = totalReferrals > 0 ? (convertedReferrals / totalReferrals) * 100 : 0;
  
  return {
    totalReferrals,
    convertedReferrals,
    conversionRate: Math.round(conversionRate * 10) / 10
  };
}

export async function getTopReferrers(limit: number = 3) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(clients)
    .orderBy(desc(clients.totalPoints))
    .limit(limit);
}

export async function removePointsEntry(pointsHistoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Buscar a entrada de pontos antes de deletar
  const entry = await db.select().from(pointsHistory)
    .where(eq(pointsHistory.id, pointsHistoryId))
    .limit(1);
  
  if (entry.length === 0) {
    throw new Error("Entrada de pontos não encontrada");
  }
  
  const pointsEntry = entry[0];
  
  // Remover os pontos do cliente
  await db.update(clients)
    .set({ 
      totalPoints: sql`${clients.totalPoints} - ${pointsEntry.points}` 
    })
    .where(eq(clients.id, pointsEntry.clientId));
  
  // Deletar a entrada do histórico
  await db.delete(pointsHistory)
    .where(eq(pointsHistory.id, pointsHistoryId));
}

// ===== COMMERCIAL LEADS =====

export async function createCommercialLead(data: InsertCommercialLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(commercialLeads).values(data);
  const insertId = (result as any)[0]?.insertId || (result as any).insertId;
  return { insertId: Number(insertId) };
}

export async function getAllCommercialLeads() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(commercialLeads).orderBy(desc(commercialLeads.createdAt));
}

export async function updateCommercialLeadStatus(leadId: number, status: 'pending' | 'contacted' | 'converted' | 'rejected') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(commercialLeads)
    .set({ status })
    .where(eq(commercialLeads.id, leadId));
}
