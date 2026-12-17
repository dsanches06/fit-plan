/**
 * @fileoverview Schemas Zod para validar o pedido e as respostas dos modelos.
 * A validação ocorre antes e depois das chamadas à IA.
 */

import { z } from 'zod'

// Campos opcionais são normalizados para uma string vazia.
const optionalText = z.string().trim().optional().default('')
const activityType = z.enum([
  'musculacao',
  'cardio',
  'funcional',
  'yoga',
  'esteira',
  'caminhada',
  'fitness',
  'outro',
])
const gymRequiredActivityTypes = new Set([
  'musculacao',
  'cardio',
  'funcional',
  'yoga',
  'esteira',
  'fitness',
])
const outsideGymFrequencies = new Set(['1-2', '3-4', '5-6', 'diaria'])
const trainingTypes = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value

    const trimmedValue = value.trim()
    return trimmedValue ? [trimmedValue] : []
  },
  z
    .array(activityType)
    .max(8)
    .refine((values) => new Set(values).size === values.length, {
      message: 'Não repita o mesmo tipo de atividade.',
    })
    .default([]),
)

// Contrato recebido pelo frontend.
const answersSchema = z
  .object({
    age: z.coerce.number().int().min(18).max(80),
    sex: z.enum(['feminino', 'masculino', 'nao-informado']),
    height: z.coerce.number().int().min(130).max(230),
    weight: z.coerce.number().int().min(35).max(300),
    practicesSport: z.enum(['sim', 'nao']),
    weeklyFrequency: optionalText,
    gymFrequency: z.enum(['nunca', '1-2', '3-4', '5+']),
    trainingType: trainingTypes,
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
  })
  .superRefine((answers, context) => {
    if (
      answers.practicesSport === 'sim' &&
      !outsideGymFrequencies.has(answers.weeklyFrequency)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['weeklyFrequency'],
        message:
          'Informe uma frequência válida para atividade fora do ginásio.',
      })
    }

    if (answers.practicesSport === 'nao' && answers.weeklyFrequency) {
      context.addIssue({
        code: 'custom',
        path: ['weeklyFrequency'],
        message: 'A frequência fora do ginásio deve ficar vazia.',
      })
    }

    if (
      answers.practicesSport === 'nao' &&
      answers.trainingType.includes('caminhada')
    ) {
      context.addIssue({
        code: 'custom',
        path: ['trainingType'],
        message: 'A caminhada requer atividade física fora do ginásio.',
      })
    }

    if (
      answers.gymFrequency === 'nunca' &&
      answers.trainingType.some((type) => gymRequiredActivityTypes.has(type))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['trainingType'],
        message: 'Selecione atividades compatíveis com a frequência de ginásio.',
      })
    }

    if (
      answers.gymFrequency === 'nunca' &&
      answers.practicesSport === 'nao' &&
      answers.trainingType.includes('outro')
    ) {
      context.addIssue({
        code: 'custom',
        path: ['trainingType'],
        message:
          'A opção "Outro" requer atividade fora do ginásio ou frequência de ginásio.',
      })
    }
  })

export const evaluationSchema = z.object({
  answers: answersSchema,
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
