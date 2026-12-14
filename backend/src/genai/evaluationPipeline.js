/**
 * @fileoverview Pipeline de avaliação com três etapas:
 * Groq analisa, Gemini ou Groq cria o plano e Groq revê o resultado.
 */

import { AIProviderError } from './errors.js'
import {
  analysisSchema,
  evaluationResultSchema,
  finalPlanSchema,
} from '../schemas/index.js'
import {
  ANALYSIS_SYSTEM_PROMPT,
  PLAN_SYSTEM_PROMPT,
  REVIEW_SYSTEM_PROMPT,
  buildAnalysisPrompt,
  buildPlanPrompt,
  buildReviewPrompt,
  calculateBaseMetrics,
  parseJsonObject,
} from '../utils/index.js'

// Remove a secção que não pertence ao tipo de avaliação escolhido.
function enforceEvaluationType(result, evaluationType) {
  if (evaluationType === 'corporal') {
    return { ...result, mealPlan: [] }
  }

  if (evaluationType === 'alimentar') {
    return { ...result, workoutPlan: [] }
  }

  return result
}

async function generatePlan(providers, request) {
  for (let index = 0; index < providers.length; index += 1) {
    const provider = providers[index]

    try {
      const planText = await provider.generateText(request)
      if (planText.trim()) return planText

      throw new AIProviderError(
        `O modelo ${provider.name} ${provider.model} devolveu uma resposta vazia.`,
        new Error('Resposta vazia.'),
        { retryable: true },
      )
    } catch (error) {
      const nextProvider = providers[index + 1]
      if (
        !(error instanceof AIProviderError) ||
        !error.retryable ||
        !nextProvider
      ) {
        throw error
      }

      console.warn(
        `Falha transitória no modelo ${provider.name} ${provider.model}; a tentar ${nextProvider.name} ${nextProvider.model}.`,
      )
    }
  }

  throw new Error('Não foi possível gerar o plano com os modelos disponíveis.')
}

export default function createEvaluationPipeline({
  analysisProvider,
  planProvider,
  planFallbackProviders = [],
  reviewProvider,
}) {
  // Liga os três provedores numa única operação de avaliação.
  return {
    // Executa análise, criação do plano e revisão final.
    async evaluate(input) {
      // Cálculos locais evitam gastar tokens com valores determinísticos.
      const metrics = calculateBaseMetrics(input.answers)

      // Etapa 1: Groq identifica perfil, riscos e restrições críticas.
      const analysisText = await analysisProvider.generateJson({
        systemPrompt: ANALYSIS_SYSTEM_PROMPT,
        userPrompt: buildAnalysisPrompt({
          answers: input.answers,
          metrics,
          evaluationType: input.evaluationType,
        }),
        temperature: 0.1,
        maxTokens: 1200,
      })
      const analysis = analysisSchema.parse(
        parseJsonObject(analysisText, 'Modelo de análise'),
      )

      // Etapa 2: Gemini cria o plano detalhado em texto.
      const planRequest = {
        systemPrompt: PLAN_SYSTEM_PROMPT,
        userPrompt: buildPlanPrompt({
          answers: input.answers,
          analysis,
          metrics,
          evaluationType: input.evaluationType,
        }),
        temperature: 0.4,
        maxTokens: 8192,
      }
      const planText = await generatePlan(
        [planProvider, ...planFallbackProviders],
        planRequest,
      )

      // Etapa 3: Groq revê o plano e devolve o JSON final.
      const reviewText = await reviewProvider.generateJson({
        systemPrompt: REVIEW_SYSTEM_PROMPT,
        userPrompt: buildReviewPrompt({
          planText,
          criticalRestrictions: analysis.criticalRestrictions,
          evaluationType: input.evaluationType,
        }),
        temperature: 0.1,
        maxTokens: 4096,
      })
      const parsedResult = finalPlanSchema.parse(
        parseJsonObject(reviewText, 'Modelo de revisão'),
      )
      const result = enforceEvaluationType(
        parsedResult,
        input.evaluationType,
      )

      // Garante que o tipo solicitado contém o plano esperado.
      if (
        input.evaluationType !== 'alimentar' &&
        result.workoutPlan.length !== 7
      ) {
        throw new Error('O plano de treino deve conter sete dias.')
      }

      if (
        input.evaluationType !== 'corporal' &&
        result.mealPlan.length !== 7
      ) {
        throw new Error('O plano alimentar deve conter sete dias.')
      }

      // Inclui as métricas calculadas pelo backend na resposta final.
      return evaluationResultSchema.parse({
        ...result,
        metrics,
      })
    },
  }
}
