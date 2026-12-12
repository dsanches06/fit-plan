import {
  analysisSchema,
  finalPlanSchema,
} from '../schemas/evaluationSchemas.js'
import { parseJsonObject } from '../utils/jsonParser.js'
import { calculateBaseMetrics } from '../utils/baseCalculations.js'
import {
  ANALYSIS_SYSTEM_PROMPT,
  PLAN_SYSTEM_PROMPT,
  REVIEW_SYSTEM_PROMPT,
  buildAnalysisPrompt,
  buildPlanPrompt,
  buildReviewPrompt,
} from './prompts.js'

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
  return {
    async evaluate(input) {
      const metrics = calculateBaseMetrics(input.answers)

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

      if (
        input.evaluationType !== 'alimentar' &&
        result.workoutPlan.length === 0
      ) {
        throw new Error('O plano de treino ficou vazio.')
      }

      if (
        input.evaluationType !== 'corporal' &&
        result.mealPlan.length === 0
      ) {
        throw new Error('O plano alimentar ficou vazio.')
      }

      return result
    },
  }
}
