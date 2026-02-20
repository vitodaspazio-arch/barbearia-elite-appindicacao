import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("Referral System - Points Logic", () => {
  it("should award 10 points when creating a referral", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a test client with unique phone
    const timestamp = Date.now();
    const clientPhone = `119${timestamp.toString().slice(-8)}`;
    await caller.clients.create({
      name: "João Silva",
      email: `joao${timestamp}@example.com`,
      phone: clientPhone,
    });

    const clients = await caller.clients.list();
    const testClient = clients.find(c => c.phone === clientPhone);
    expect(testClient).toBeDefined();
    expect(testClient!.totalPoints).toBe(0);

    // Create a referral
    const result = await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Maria Santos",
      referredEmail: "maria@example.com",
      referredPhone: "11988888888",
    });

    expect(result.success).toBe(true);

    // Verify points were added
    const updatedClient = await caller.clients.getById({ id: testClient!.id });
    expect(updatedClient?.totalPoints).toBe(10);

    // Verify points history
    const history = await caller.points.getHistory({ clientId: testClient!.id });
    expect(history.length).toBe(1);
    expect(history[0]?.points).toBe(10);
    expect(history[0]?.type).toBe("referral");
    expect(history[0]?.description).toContain("Ganhou 10 pts por indicar Maria Santos");
  });

  it("should award additional 10 points when referral converts to club", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create client and referral with unique phone
    const timestamp = Date.now();
    const clientPhone = `118${timestamp.toString().slice(-8)}`;
    await caller.clients.create({
      name: "Pedro Costa",
      email: `pedro${timestamp}@example.com`,
      phone: clientPhone,
    });

    const clients = await caller.clients.list();
    const testClient = clients.find(c => c.phone === clientPhone);
    expect(testClient).toBeDefined();

    const referralResult = await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Ana Lima",
      referredEmail: "ana@example.com",
      referredPhone: "11988888887",
    });

    // Verify initial 10 points
    let updatedClient = await caller.clients.getById({ id: testClient!.id });
    expect(updatedClient?.totalPoints).toBe(10);

    // Convert to club
    await caller.referrals.convertToClub({ referralId: referralResult.referralId! });

    // Verify additional 10 points (total 20)
    updatedClient = await caller.clients.getById({ id: testClient!.id });
    expect(updatedClient?.totalPoints).toBe(20);

    // Verify points history has both entries
    const history = await caller.points.getHistory({ clientId: testClient!.id });
    expect(history.length).toBe(2);
    
    const referralPoints = history.find(h => h.type === "referral");
    const conversionPoints = history.find(h => h.type === "conversion");
    
    expect(referralPoints?.points).toBe(10);
    expect(conversionPoints?.points).toBe(10);
    expect(conversionPoints?.description).toContain("virou membro do clube");
  });

  it("should not allow converting the same referral twice", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create client and referral with unique phone
    const timestamp = Date.now();
    const clientPhone = `117${timestamp.toString().slice(-8)}`;
    await caller.clients.create({
      name: "Carlos Mendes",
      email: `carlos${timestamp}@example.com`,
      phone: clientPhone,
    });

    const clients = await caller.clients.list();
    const testClient = clients.find(c => c.phone === clientPhone);

    const referralResult = await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Beatriz Alves",
      referredEmail: "beatriz@example.com",
      referredPhone: "11988888886",
    });

    // First conversion should succeed
    await caller.referrals.convertToClub({ referralId: referralResult.referralId! });

    // Second conversion should fail
    await expect(
      caller.referrals.convertToClub({ referralId: referralResult.referralId! })
    ).rejects.toThrow("já foi convertida");

    // Verify points remain at 20 (not 30)
    const updatedClient = await caller.clients.getById({ id: testClient!.id });
    expect(updatedClient?.totalPoints).toBe(20);
  });

  it("should calculate dashboard stats correctly", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Get initial stats
    const initialStats = await caller.dashboard.getStats();
    const initialReferrals = initialStats.totalReferrals;
    const initialConverted = initialStats.convertedReferrals;

    // Create test data with unique phone
    const timestamp = Date.now();
    const clientPhone = `116${timestamp.toString().slice(-8)}`;
    await caller.clients.create({
      name: "Teste Dashboard",
      email: `dashboard${timestamp}@example.com`,
      phone: clientPhone,
    });

    const clients = await caller.clients.list();
    const testClient = clients.find(c => c.phone === clientPhone);

    // Create 3 referrals
    const ref1 = await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Ref 1",
      referredEmail: "ref1@example.com",
      referredPhone: "11999999991",
    });

    await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Ref 2",
      referredPhone: "11999999992",
      referredEmail: "ref2@example.com",
    });

    await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Ref 3",
      referredEmail: "ref3@example.com",
      referredPhone: "11999999993",
    });

    // Convert only 1 to club
    await caller.referrals.convertToClub({ referralId: ref1.referralId! });

    // Check stats
    const stats = await caller.dashboard.getStats();
    expect(stats.totalReferrals).toBe(initialReferrals + 3);
    expect(stats.convertedReferrals).toBe(initialConverted + 1);
    
    // Conversion rate should be calculated correctly
    const expectedRate = ((initialConverted + 1) / (initialReferrals + 3)) * 100;
    expect(stats.conversionRate).toBeCloseTo(expectedRate, 1);
  });
});
