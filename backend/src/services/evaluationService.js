/**
 * @fileoverview Serviço da avaliação.
 * Valida o pedido e cria uma instância única do pipeline de IA.
 */

import { getAIConfig } from '../config/ai.js'
import GeminiProvider from '../genai/GeminiProvider.js'
import GroqProvider from '../genai/GroqProvider.js'
import createEvaluationPipeline from '../genai/evaluationPipeline.js'
import { evaluationSchema } from '../schemas/evaluationSchemas.js'

let pipeline

// Inicialização preguiçosa: cria os clientes apenas na primeira avaliação.
function getPipeline() {
  if (pipeline) return pipeline

  const config = getAIConfig()
  pipeline = createEvaluationPipeline({
    analysisProvider: new GroqProvider({
      apiKey: config.groqApiKey,
      model: config.groqAnalysisModel,
    }),
    planProvider: new GeminiProvider({
      apiKey: config.geminiApiKey,
      model: config.geminiPlanModel,
    }),
    reviewProvider: new GroqProvider({
      apiKey: config.groqApiKey,
      model: config.groqReviewModel,
    }),
  })

  return pipeline
}

export async function evaluate(input) {
  // Valida o contrato antes de chamar qualquer provedor.
  const parsedInput = evaluationSchema.parse(input)
  return getPipeline().evaluate(parsedInput)
}
