import { getAIConfig } from '../config/ai.js'
import GeminiProvider from '../genai/GeminiProvider.js'
import GroqProvider from '../genai/GroqProvider.js'
import createEvaluationPipeline from '../genai/evaluationPipeline.js'
import { evaluationSchema } from '../schemas/evaluationSchemas.js'

let pipeline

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
  const parsedInput = evaluationSchema.parse(input)
  return getPipeline().evaluate(parsedInput)
}
