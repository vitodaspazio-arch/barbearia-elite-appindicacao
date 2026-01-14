import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  clients: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        email: z.string().email("Email inválido"),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createClient({
          name: input.name,
          email: input.email,
          phone: input.phone || null,
          totalPoints: 0,
        });
        return { success: true };
      }),

    list: protectedProcedure.query(async () => {
      return await db.getAllClients();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getClientById(input.id);
      }),
  }),

  referrals: router({
    create: protectedProcedure
      .input(z.object({
        referrerId: z.number(),
        referredName: z.string().min(1, "Nome do indicado é obrigatório"),
        referredEmail: z.string().email("Email inválido"),
        referredPhone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Criar a indicação
        const result = await db.createReferral({
          referrerId: input.referrerId,
          referredName: input.referredName,
          referredEmail: input.referredEmail,
          referredPhone: input.referredPhone || null,
          status: 'pending',
          pointsAwarded: 10,
          conversionPointsAwarded: 0,
        });

        const referralId = result.insertId;

        // Adicionar 10 pontos ao indicador
        await db.updateClientPoints(input.referrerId, 10);

        // Criar histórico de pontos
        await db.createPointsHistory({
          clientId: input.referrerId,
          referralId: referralId || null,
          points: 10,
          type: 'referral',
          description: `Ganhou 10 pts por indicar ${input.referredName}`,
        });

        return { success: true, referralId };
      }),

    list: protectedProcedure.query(async () => {
      return await db.getAllReferrals();
    }),

    listByReferrer: protectedProcedure
      .input(z.object({ referrerId: z.number() }))
      .query(async ({ input }) => {
        return await db.getReferralsByReferrer(input.referrerId);
      }),

    convertToClub: protectedProcedure
      .input(z.object({ referralId: z.number() }))
      .mutation(async ({ input }) => {
        const referral = await db.getReferralById(input.referralId);
        
        if (!referral) {
          throw new Error("Indicação não encontrada");
        }

        if (referral.status === 'converted') {
          throw new Error("Esta indicação já foi convertida");
        }

        // Converter a indicação
        await db.convertReferralToClub(input.referralId);

        // Adicionar 10 pontos extras ao indicador
        await db.updateClientPoints(referral.referrerId, 10);

        // Criar histórico de pontos
        await db.createPointsHistory({
          clientId: referral.referrerId,
          referralId: input.referralId,
          points: 10,
          type: 'conversion',
          description: `Ganhou 10 pts porque ${referral.referredName} assinou o clube`,
        });

        return { success: true };
      }),
  }),

  points: router({
    getHistory: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPointsHistoryByClient(input.clientId);
      }),
  }),

  dashboard: router({
    getStats: protectedProcedure.query(async () => {
      return await db.getDashboardStats();
    }),

    getTopReferrers: protectedProcedure
      .input(z.object({ limit: z.number().default(3) }))
      .query(async ({ input }) => {
        return await db.getTopReferrers(input.limit);
      }),
  }),
});

export type AppRouter = typeof appRouter;
