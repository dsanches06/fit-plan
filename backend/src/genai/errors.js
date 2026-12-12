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
