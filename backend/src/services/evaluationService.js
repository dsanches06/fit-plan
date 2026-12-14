/**
 * @fileoverview Serviço da avaliação.
 * Valida o pedido e cria uma instância única do pipeline de IA.
 */

import { getAIConfig } from '../config/index.js'
import {
  createEvaluationPipeline,
  GeminiProvider,
  GroqProvider,
} from '../genai/index.js'
import { evaluationSchema } from '../schemas/index.js'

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
      fallbackModel: config.geminiFallbackModel,
    }),
    planFallbackProviders: config.groqPlanModels.map(
      (model) =>
        new GroqProvider({
          apiKey: config.groqApiKey,
          model,
        }),
    ),
    reviewProvider: new GroqProvider({
      apiKey: config.groqApiKey,
      model: config.groqReviewModel,
    }),
  })

  return pipeline
}

export async function evaluate(input) {
  // Valida o pedido e delega ao pipeline já configurado.
  const parsedInput = evaluationSchema.parse(input)
  return getPipeline().evaluate(parsedInput)
}
