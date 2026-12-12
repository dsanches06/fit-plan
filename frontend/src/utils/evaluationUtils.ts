/**
 * @fileoverview Utilitários de apresentação usados pelos formulários e PDF.
 * Converte códigos internos em textos legíveis para o utilizador.
 */

import { evaluationOptions, goalOptions } from './evaluation.constants'

export function formatAnswer(
  value: string,
  labels: Record<string, string>,
) {
  if (!value) return 'Não informado'
  return labels[value] ?? value
}

export function formatYesNo(value: string) {
  return value === 'sim'
    ? 'Sim'
    : value === 'nao'
      ? 'Não'
      : 'Não informado'
}

export function formatCalories(value: number | null) {
  return value === null ? 'Não calculado' : `${value} kcal`
}

export function formatPlanType(evaluationType: string) {
  return (
    evaluationOptions.find(({ value }) => value === evaluationType)?.label ??
    'Avaliação'
  )
}

export function formatGoal(goal: string) {
  return (
    goalOptions.find(({ value }) => value === goal)?.label ??
    'Não informado'
  )
}
