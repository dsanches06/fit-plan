/**
 * @fileoverview Serviço HTTP da avaliação.
 * Envia o questionário via fetch e valida a resposta antes de a devolver.
 */

import type {
  Answers,
  EvaluationMetrics,
  EvaluationResult,
  EvaluationType,
} from '../types'

type EvaluationRequest = {
  answers: Answers
  evaluationType: EvaluationType
}

// Valida arrays de texto recebidos da API.
function isStringArray(value: unknown): value is string[] {
  // Confirma que todos os itens da resposta são texto.
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string')
  )
}

function isNumberOrNull(value: unknown): value is number | null {
  // Aceita números finitos ou null para métricas opcionais.
  return value === null || (typeof value === 'number' && Number.isFinite(value))
}

function isEvaluationMetrics(value: unknown): value is EvaluationMetrics {
  // Valida o conjunto completo de métricas devolvido pelo backend.
  if (!value || typeof value !== 'object') return false

  const metrics = value as Partial<EvaluationMetrics>

  return (
    typeof metrics.bmi === 'number' &&
    Number.isFinite(metrics.bmi) &&
    typeof metrics.bmiStatus === 'string' &&
    isNumberOrNull(metrics.bmr) &&
    typeof metrics.activityFactor === 'number' &&
    Number.isFinite(metrics.activityFactor) &&
    isNumberOrNull(metrics.maintenanceCalories) &&
    isNumberOrNull(metrics.targetCalories) &&
    typeof metrics.isSenior === 'boolean'
  )
}

// Garante que o resultado contém os três campos usados pelo frontend.
function isEvaluationResult(value: unknown): value is EvaluationResult {
  // Garante que o frontend recebe apenas o contrato esperado.
  if (!value || typeof value !== 'object') return false

  const result = value as Partial<EvaluationResult>

  return (
    isStringArray(result.workoutPlan) &&
    isStringArray(result.mealPlan) &&
    isStringArray(result.recommendations) &&
    isEvaluationMetrics(result.metrics)
  )
}

// Cria uma avaliação através da API Express.
export async function createEvaluation(
  request: EvaluationRequest,
): Promise<EvaluationResult> {
  // Envia o questionário e devolve o resultado validado.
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

  // Não entrega dados malformados ao componente de resultados.
  if (!isEvaluationResult(result)) {
    throw new Error('Resposta da API inválida.')
  }

  return result
}
