import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as authService from "./auth";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const user = await authService.authenticateUser(input.email, input.password);
          
          // Criar token JWT
          const token = jwt.sign(
            { userId: user.id, email: user.email },
            ENV.cookieSecret,
            { expiresIn: '7d' }
          );
          
          // Definir cookie de sessão
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
          });
          
          return {
            success: true,
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            },
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao fazer login");
        }
      }),
    
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const user = await authService.createUser(input.email, input.password, input.name);
          return {
            success: true,
            message: "Usuário criado com sucesso",
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao criar usuário");
        }
      }),
    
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
        email: z.string().email("Email inválido").or(z.literal("")).optional(),
        phone: z.string().min(1, "Telefone é obrigatório"),
        barber: z.enum(["Hierro", "Cauê", "Ariel", "Leandro"]).optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createClient({
          name: input.name,
          email: input.email || null,
          phone: input.phone,
          barber: input.barber || null,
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

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1, "Nome é obrigatório").optional(),
        email: z.string().email("Email inválido").or(z.literal("")).optional(),
        phone: z.string().optional(),
        barber: z.enum(["Hierro", "Cauê", "Ariel", "Leandro"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        await db.updateClient(id, updateData);
        return { success: true };
      }),
  }),

  referrals: router({
    create: protectedProcedure
      .input(z.object({
        referrerId: z.number(),
        referredName: z.string().min(1, "Nome do indicado é obrigatório"),
        referredEmail: z.string().email("Email inválido").or(z.literal("")).optional(),
        referredPhone: z.string().min(1, "Telefone é obrigatório"),
      }))
      .mutation(async ({ input }) => {
        // Criar a indicação
        const result = await db.createReferral({
          referrerId: input.referrerId,
          referredName: input.referredName,
          referredEmail: input.referredEmail || null,
          referredPhone: input.referredPhone,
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

        // Adicionar pontos ao cliente
        await db.updateClientPoints(referral.referrerId, 10);

        // Registrar no histórico
        await db.createPointsHistory({
          clientId: referral.referrerId,
          referralId: input.referralId,
          points: 10,
          type: 'conversion',
          description: `Ganhou 10 pts - ${referral.referredName} virou membro do clube`
        });

        return { success: true };
      }),

    markAsVisited: protectedProcedure
      .input(z.object({ referralId: z.number() }))
      .mutation(async ({ input }) => {
        const referral = await db.getReferralById(input.referralId);
        
        if (!referral) {
          throw new Error("Indicação não encontrada");
        }

        if (referral.convertedToVisit) {
          throw new Error("Esta indicação já foi marcada como visitou");
        }

        // Marcar como visitou e adicionar pontos (a função já adiciona os pontos e registra no histórico)
        await db.markReferralAsVisited(input.referralId);

        return { success: true };
      }),

    markAsContacted: protectedProcedure
      .input(z.object({ 
        referralId: z.number(),
        notes: z.string().optional()
      }))
      .mutation(async ({ input }) => {
        await db.markReferralAsContacted(input.referralId, input.notes);
        return { success: true };
      }),

    importBulk: protectedProcedure
      .input(z.object({
        referrerId: z.number(),
        referrals: z.array(z.object({
          referredName: z.string().min(1),
          referredPhone: z.string().min(1),
          referredEmail: z.string().optional(),
        }))
      }))
      .mutation(async ({ input }) => {
        const results = { success: 0, errors: [] as string[] };
        
        for (const referral of input.referrals) {
          try {
            // Criar a indicação
            const result = await db.createReferral({
              referrerId: input.referrerId,
              referredName: referral.referredName,
              referredEmail: referral.referredEmail || null,
              referredPhone: referral.referredPhone,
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
              description: `Ganhou 10 pts por indicar ${referral.referredName}`,
            });

            results.success++;
          } catch (error: any) {
            results.errors.push(`Erro ao importar ${referral.referredName}: ${error?.message || 'Erro desconhecido'}`);
          }
        }

        return results;
      }),
  }),

  points: router({
    getHistory: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPointsHistoryByClient(input.clientId);
      }),
    
    remove: protectedProcedure
      .input(z.object({ pointsHistoryId: z.number() }))
      .mutation(async ({ input }) => {
        await db.removePointsEntry(input.pointsHistoryId);
        return { success: true };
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

  // Router de leads comerciais (público para captura de interessados)
  leads: router({
    create: publicProcedure
      .input(z.object({
        name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
        email: z.string().email("Email inválido"),
        phone: z.string().min(10, "Telefone inválido"),
        barbershopName: z.string().min(2, "Nome da barbearia deve ter pelo menos 2 caracteres"),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createCommercialLead({
          ...input,
          status: 'pending',
        });
        return { success: true, leadId: result.insertId };
      }),

    list: protectedProcedure
      .query(async ({ ctx }) => {
        // Apenas admins podem ver leads
        if (ctx.user.role !== 'admin') {
          throw new Error('Acesso negado');
        }
        return await db.getAllCommercialLeads();
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        leadId: z.number(),
        status: z.enum(['pending', 'contacted', 'converted', 'rejected']),
      }))
      .mutation(async ({ input, ctx }) => {
        // Apenas admins podem atualizar status
        if (ctx.user.role !== 'admin') {
          throw new Error('Acesso negado');
        }
        await db.updateCommercialLeadStatus(input.leadId, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
