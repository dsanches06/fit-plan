/**
 * @fileoverview Constantes e utilitários partilhados pelo plano alimentar.
 */

export const MEAL_PERIOD_LABELS = [
  'Pequeno-almoço',
  'Almoço',
  'Lanche da tarde',
  'Jantar',
]

export function getMealPlanHighlight(entry: string): string {
  const lowerContent = entry.toLowerCase()

  if (lowerContent.includes('hidrata')) {
    return 'Hidratação'
  }
  if (lowerContent.includes('proteína')) {
    return 'Proteína de qualidade'
  }
  if (lowerContent.includes('fruta')) {
    return 'Mais frutas e vegetais'
  }
  if (lowerContent.includes('equilibr')) {
    return 'Refeições equilibradas'
  }

  return 'Plano equilibrado'
}
