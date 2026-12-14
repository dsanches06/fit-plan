/**
 * @fileoverview Adaptador do SDK Groq para texto e respostas JSON.
 * É usado na análise inicial e na revisão final do plano.
 */

import Groq from 'groq-sdk'
import BaseAIProvider from './BaseAIProvider.js'
import {
  AIConfigurationError,
  AIProviderError,
  isRetryableProviderError,
} from './errors.js'

export default class GroqProvider extends BaseAIProvider {
  constructor({ apiKey, model }) {
    super('Groq', model)

    if (!apiKey) {
      throw new AIConfigurationError(
        'GROQ_API_KEY não está configurada.',
      )
    }

    this.client = new Groq({ apiKey })
  }

  async generateText({
    systemPrompt,
    userPrompt,
    temperature = 0.2,
    maxTokens = 4096,
  }) {
    // Resposta textual para etapas que não exigem JSON estruturado.
    // Usa o chat completion para respostas textuais.
    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        max_tokens: maxTokens,
      })

      return response.choices[0]?.message?.content || ''
    } catch (error) {
      throw new AIProviderError(
        `Falha ao chamar o modelo Groq ${this.model}.`,
        error,
        { retryable: isRetryableProviderError(error) },
      )
    }
  }

  async generateJson({
    systemPrompt,
    userPrompt,
    temperature = 0.1,
    maxTokens = 4096,
  }) {
    // O response_format força o modelo a devolver um objeto JSON.
    // Força um objeto JSON através do response_format.
    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      })

      return response.choices[0]?.message?.content || ''
    } catch (error) {
      throw new AIProviderError(
        `Falha ao chamar o modelo Groq ${this.model}.`,
        error,
        { retryable: isRetryableProviderError(error) },
      )
    }
  }
}
