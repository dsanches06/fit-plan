/**
 * @fileoverview Utilitários de apresentação usados pelos formulários e PDF.
 * Converte códigos internos em textos legíveis para o utilizador.
 */

import { evaluationOptions, goalOptions } from './evaluation.constants'

export function formatAnswer(
  value: string,
  labels: Record<string, string>,
) {
  // Converte códigos internos no texto apresentado ao utilizador.
  if (!value) return 'Não informado'
  return labels[value] ?? value
}

export function formatYesNo(value: string) {
  // Normaliza respostas Sim/Não para texto legível.
  return value === 'sim'
    ? 'Sim'
    : value === 'nao'
      ? 'Não'
      : 'Não informado'
}

export function formatCalories(value: number | null) {
  // Mostra calorias ou um estado quando o valor não foi calculado.
  return value === null ? 'Não calculado' : `${value} kcal`
}

export function formatPlanType(evaluationType: string) {
  // Obtém o rótulo do tipo de avaliação selecionado.
  return (
    evaluationOptions.find(({ value }) => value === evaluationType)?.label ??
    'Avaliação'
  )
}

export function formatGoal(goal: string) {
  // Obtém o rótulo do objetivo selecionado.
  return (
    goalOptions.find(({ value }) => value === goal)?.label ??
    'Não informado'
  )
}
