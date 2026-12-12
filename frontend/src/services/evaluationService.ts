import type {
  Answers,
  EvaluationResult,
  EvaluationType,
} from '../types/evaluation'

type EvaluationRequest = {
  answers: Answers
  evaluationType: EvaluationType
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string')
  )
}

function isEvaluationResult(value: unknown): value is EvaluationResult {
  if (!value || typeof value !== 'object') return false

  const result = value as Partial<EvaluationResult>

  return (
    isStringArray(result.workoutPlan) &&
    isStringArray(result.mealPlan) &&
    isStringArray(result.recommendations)
  )
}

export async function createEvaluation(
  request: EvaluationRequest,
): Promise<EvaluationResult> {
  const response = await fetch('/api/evaluations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    let message = 'Não foi possível gerar a avaliação.'

    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // Mantém a mensagem padrão quando a resposta não é JSON.
    }

    throw new Error(message)
  }

  const result: unknown = await response.json()

  if (!isEvaluationResult(result)) {
    throw new Error('Resposta da API inválida.')
  }

  return result
}
