/**
 * @fileoverview Erros tipados usados pelos provedores e pelo middleware.
 * O código permite responder com o estado HTTP adequado.
 */

const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504])
const RETRYABLE_ERROR_CODES = new Set([
  'DEADLINE_EXCEEDED',
  'INTERNAL',
  'RESOURCE_EXHAUSTED',
  'UNAVAILABLE',
])

export class AIConfigurationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AIConfigurationError'
    this.code = 'AI_CONFIGURATION_ERROR'
  }
}

export class AIProviderError extends Error {
  constructor(message, cause, { retryable = false } = {}) {
    super(message, { cause })
    this.name = 'AIProviderError'
    this.code = 'AI_PROVIDER_ERROR'
    this.retryable = retryable
  }
}

export function isRetryableProviderError(error) {
  const statuses = [
    error?.status,
    error?.cause?.status,
    error?.response?.status,
    error?.cause?.response?.status,
  ]

  for (const status of statuses) {
    if (Number.isInteger(status) && RETRYABLE_STATUS_CODES.has(status)) {
      return true
    }
    if (
      typeof status === 'string' &&
      /^\d+$/.test(status) &&
      RETRYABLE_STATUS_CODES.has(Number(status))
    ) {
      return true
    }
  }

  const codes = [
    error?.code,
    error?.cause?.code,
    error?.cause?.error?.status,
  ]
  if (codes.some((code) => RETRYABLE_ERROR_CODES.has(code))) return true

  const message = `${error?.message || ''} ${error?.cause?.message || ''}`
    .toLowerCase()
  return /rate limit|resource_exhausted|temporarily unavailable|high demand|token limit|tokens? per minute|context length|too many tokens/.test(
    message,
  )
}
