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
  return {
    groqApiKey: process.env.GROQ_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    groqAnalysisModel:
      process.env.GROQ_ANALYSIS_MODEL || 'openai/gpt-oss-20b',
    geminiPlanModel:
      process.env.GEMINI_PLAN_MODEL || 'gemini-3.5-flash-lite',
    groqReviewModel:
      process.env.GROQ_REVIEW_MODEL || 'openai/gpt-oss-120b',
  }
}
