/**
 * @fileoverview Adaptador do SDK Gemini para texto e respostas JSON.
 * É usado para criar o plano detalhado de treino e alimentação.
 */

import { GoogleGenAI } from '@google/genai'
import BaseAIProvider from './BaseAIProvider.js'
import {
  AIConfigurationError,
  AIProviderError,
  isRetryableProviderError,
} from './errors.js'

function getErrorStatus(error) {
  const statuses = [
    error?.status,
    error?.cause?.status,
    error?.response?.status,
    error?.cause?.response?.status,
  ]

  for (const status of statuses) {
    if (Number.isInteger(status)) return status
    if (typeof status === 'string' && /^\d+$/.test(status)) {
      return Number(status)
    }
  }

  return null
}

function supportsTemperature(model) {
  const version = /^gemini-(\d+)(?:\.(\d+))?/.exec(model)
  if (!version) return true

  const major = Number(version[1])
  const minor = Number(version[2] || 0)
  return major < 3 || (major === 3 && minor < 6)
}

export default class GeminiProvider extends BaseAIProvider {
  constructor({ apiKey, model, fallbackModel }) {
    super('Gemini', model)

    if (!apiKey) {
      throw new AIConfigurationError(
        'GEMINI_API_KEY não está configurada.',
      )
    }

    this.fallbackModel = fallbackModel
    this.client = new GoogleGenAI({ apiKey })
  }

  async generateText({
    systemPrompt,
    userPrompt,
    temperature = 0.4,
    maxTokens = 8192,
  }) {
    return this.generateContent({
      systemPrompt,
      userPrompt,
      temperature,
      maxTokens,
      responseMimeType: 'text/plain',
    })
  }

  async generateJson({
    systemPrompt,
    userPrompt,
    temperature = 0.2,
    maxTokens = 8192,
  }) {
    return this.generateContent({
      systemPrompt,
      userPrompt,
      temperature,
      maxTokens,
      responseMimeType: 'application/json',
    })
  }

  async generateContent({
    systemPrompt,
    userPrompt,
    temperature,
    maxTokens,
    responseMimeType,
  }) {
    const models = [...new Set([this.model, this.fallbackModel].filter(Boolean))]

    for (let index = 0; index < models.length; index += 1) {
      const model = models[index]

      try {
        const config = {
          maxOutputTokens: maxTokens,
          responseMimeType,
        }
        if (supportsTemperature(model)) config.temperature = temperature

        const response = await this.client.models.generateContent({
          model,
          contents: `${systemPrompt}\n\n${userPrompt}`,
          config,
        })

        if (index > 0) {
          console.warn(`Fallback Gemini utilizado: ${model}.`)
        }

        return response.text || ''
      } catch (error) {
        const nextModel = models[index + 1]
        const retryable = isRetryableProviderError(error)
        if (!nextModel || !retryable) {
          throw new AIProviderError(
            `Falha ao chamar o modelo Gemini ${model}.`,
            error,
            { retryable },
          )
        }

        console.warn(
          `Falha transitória no Gemini ${model} (HTTP ${getErrorStatus(error) ?? 'desconhecido'}); a tentar ${nextModel}.`,
        )
      }
    }

    throw new AIProviderError('Não há modelos Gemini configurados.')
  }
}
