/**
 * @fileoverview Schemas Zod para validar o pedido e as respostas dos modelos.
 * A validação ocorre antes e depois das chamadas à IA.
 */

import { z } from 'zod'

// Campos opcionais são normalizados para uma string vazia.
const optionalText = z.string().trim().optional().default('')

// Contrato recebido pelo frontend.
export const evaluationSchema = z.object({
  answers: z.object({
    age: z.coerce.number().int().min(18).max(80),
    sex: z.enum(['feminino', 'masculino', 'nao-informado']),
    height: z.coerce.number().int().min(130).max(230),
    weight: z.coerce.number().int().min(35).max(300),
    practicesSport: z.enum(['sim', 'nao']),
    weeklyFrequency: optionalText,
    gymFrequency: z.enum(['nunca', '1-2', '3-4', '5+']),
    trainingType: optionalText,
    healthConditions: z
      .array(z.enum(['Alergias', 'Diabetes', 'Outras']))
      .default([]),
    usesSupplements: optionalText,
    goal: z.enum(['emagrecer', 'ganhar-massa', 'manter-peso']),
    goalDetails: optionalText,
    foodPreference: z
      .array(
        z.enum([
          'sem-restricoes',
          'vegetariana',
          'vegana',
          'sem-gluten',
          'sem-lactose',
          'outra',
        ]),
      )
      .min(1),
  }),
  evaluationType: z.enum(['corporal', 'alimentar', 'ambas']),
})

// Contrato da primeira etapa: análise do perfil pelo Groq.
export const analysisSchema = z.object({
  profileSummary: z.string().trim().min(1),
  criticalRestrictions: z.array(z.string().trim().min(1)),
  riskFlags: z.array(z.string().trim().min(1)),
})

// Contrato da resposta final enviada ao frontend.
export const finalPlanSchema = z.object({
  workoutPlan: z.array(z.string().trim().min(1)),
  mealPlan: z.array(z.string().trim().min(1)),
  recommendations: z.array(z.string().trim().min(1)).min(1),
})

// Métricas calculadas localmente antes das chamadas à IA.
export const metricsSchema = z.object({
  bmi: z.number().finite(),
  bmiStatus: z.string().trim().min(1),
  bmr: z.number().finite().nullable(),
  activityFactor: z.number().finite(),
  maintenanceCalories: z.number().finite().nullable(),
  targetCalories: z.number().finite().nullable(),
  isSenior: z.boolean(),
})

// Contrato completo devolvido ao frontend.
export const evaluationResultSchema = finalPlanSchema.extend({
  metrics: metricsSchema,
})
