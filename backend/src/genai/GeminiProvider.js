/**
 * @fileoverview Adaptador do SDK Gemini para texto e respostas JSON.
 * É usado para criar o plano detalhado de treino e alimentação.
 */

import { GoogleGenAI } from '@google/genai'
import BaseAIProvider from './BaseAIProvider.js'
import {
  AIConfigurationError,
  AIProviderError,
} from './errors.js'

export default class GeminiProvider extends BaseAIProvider {
  constructor({ apiKey, model }) {
    super('Gemini', model)

    if (!apiKey) {
      throw new AIConfigurationError(
        'GEMINI_API_KEY não está configurada.',
      )
    }

    this.client = new GoogleGenAI({ apiKey })
  }

  async generateText({
    systemPrompt,
    userPrompt,
    temperature = 0.4,
    maxTokens = 8192,
  }) {
    // O Gemini recebe o prompt de sistema e o pedido numa só mensagem.
    // Combina prompt de sistema e pedido numa única geração.
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: `${systemPrompt}\n\n${userPrompt}`,
        config: {
          temperature,
          maxOutputTokens: maxTokens,
          responseMimeType: 'text/plain',
        },
      })

      return response.text || ''
    } catch (error) {
      throw new AIProviderError(
        `Falha ao chamar o modelo Gemini ${this.model}.`,
        error,
      )
    }
  }

  async generateJson({
    systemPrompt,
    userPrompt,
    temperature = 0.2,
    maxTokens = 8192,
  }) {
    // responseMimeType garante uma resposta JSON quando suportado pelo modelo.
    // Solicita JSON através do MIME type da resposta.
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: `${systemPrompt}\n\n${userPrompt}`,
        config: {
          temperature,
          maxOutputTokens: maxTokens,
          responseMimeType: 'application/json',
        },
      })

      return response.text || ''
    } catch (error) {
      throw new AIProviderError(
        `Falha ao chamar o modelo Gemini ${this.model}.`,
        error,
      )
    }
  }
}
