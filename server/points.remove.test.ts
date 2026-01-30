import { describe, expect, it } from "vitest";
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
    password: null,
    loginMethod: "test",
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

describe("points.remove", () => {
  it("deve remover entrada de pontos e atualizar saldo do cliente", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Criar cliente de teste
    const timestamp = Date.now();
    const clientPhone = `119${timestamp.toString().slice(-8)}`;
    await caller.clients.create({
      name: "Cliente Teste Remoção",
      email: `test-remove-${timestamp}@example.com`,
      phone: clientPhone,
    });

    const clients = await db.getAllClients();
    const testClient = clients.find((c) => c.phone === clientPhone);
    expect(testClient).toBeDefined();

    // Criar indicação para gerar pontos
    const referredEmail = `referred-remove-${Date.now()}@example.com`;
    await caller.referrals.create({
      referrerId: testClient!.id,
      referredName: "Amigo Teste",
      referredEmail,
      referredPhone: "11988888888",
    });

    // Verificar que cliente ganhou 10 pontos
    const clientsAfterReferral = await db.getAllClients();
    const clientWithPoints = clientsAfterReferral.find((c) => c.id === testClient!.id);
    expect(clientWithPoints?.totalPoints).toBe(10);

    // Buscar histórico de pontos
    const history = await db.getPointsHistoryByClient(testClient!.id);
    expect(history.length).toBeGreaterThan(0);
    const pointsEntry = history[0];

    // Remover entrada de pontos
    await caller.points.remove({ pointsHistoryId: pointsEntry.id });

    // Verificar que pontos foram removidos
    const clientsAfterRemoval = await db.getAllClients();
    const clientAfterRemoval = clientsAfterRemoval.find((c) => c.id === testClient!.id);
    expect(clientAfterRemoval?.totalPoints).toBe(0);

    // Verificar que entrada foi removida do histórico
    const historyAfterRemoval = await db.getPointsHistoryByClient(testClient!.id);
    expect(historyAfterRemoval.length).toBe(0);
  });
});
