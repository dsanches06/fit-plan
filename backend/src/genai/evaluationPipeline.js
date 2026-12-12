/**
 * @fileoverview Pipeline de avaliação com três etapas:
 * Groq analisa, Gemini cria o plano e Groq revê o resultado.
 */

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

export default function createEvaluationPipeline({
  analysisProvider,
  planProvider,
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
      const planText = await planProvider.generateText({
        systemPrompt: PLAN_SYSTEM_PROMPT,
        userPrompt: buildPlanPrompt({
          analysis,
          metrics,
          evaluationType: input.evaluationType,
        }),
        temperature: 0.4,
        maxTokens: 8192,
      })

      if (!planText.trim()) {
        throw new Error('Modelo de plano devolveu uma resposta vazia.')
      }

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
