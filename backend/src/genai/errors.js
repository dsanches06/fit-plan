/**
 * @fileoverview Erros tipados usados pelos provedores e pelo middleware.
 * O código permite responder com o estado HTTP adequado.
 */

export class AIConfigurationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AIConfigurationError'
    this.code = 'AI_CONFIGURATION_ERROR'
  }
}

export class AIProviderError extends Error {
  constructor(message, cause) {
    super(message, { cause })
    this.name = 'AIProviderError'
    this.code = 'AI_PROVIDER_ERROR'
  }
}
