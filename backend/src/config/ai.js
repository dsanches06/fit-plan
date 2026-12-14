/**
 * @fileoverview Configuração central dos provedores e modelos de IA.
 * Os valores podem ser alterados no backend/.env sem mudar o código.
 */

import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

// Reúne todas as variáveis usadas pelo pipeline de avaliação.
export function getAIConfig() {
  const groqPlanModel = process.env.GROQ_PLAN_MODEL || 'qwen/qwen3.8-27b'
  const groqPlanFallbackModels = (
    process.env.GROQ_PLAN_FALLBACK_MODELS ||
    'openai/gpt-oss-20b,openai/gpt-oss-120b'
  )
    .split(',')
    .map((model) => model.trim())
    .filter(Boolean)

  return {
    groqApiKey: process.env.GROQ_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    groqAnalysisModel:
      process.env.GROQ_ANALYSIS_MODEL || 'openai/gpt-oss-20b',
    geminiPlanModel:
      process.env.GEMINI_PLAN_MODEL || 'gemini-3.5-flash-lite',
    geminiFallbackModel:
      process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.8-flash',
    groqPlanModels: [
      ...new Set([groqPlanModel, ...groqPlanFallbackModels]),
    ],
    groqReviewModel:
      process.env.GROQ_REVIEW_MODEL || 'openai/gpt-oss-120b',
  }
}
