/**
 * @fileoverview Constantes e utilitários partilhados pelo plano alimentar.
 */

export const MEAL_PERIOD_LABELS = [
  'Pequeno-almoço',
  'Almoço',
  'Lanche da tarde',
  'Jantar',
]

const weekDays = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
]

export type MealDay = {
  day: string
  meals: string[]
  highlight: string
}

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

export function parseMealDay(entry: string, index: number): MealDay {
  const normalized = entry.trim()
  const day = weekDays[index] ?? `Dia ${index + 1}`
  const dayPattern = new RegExp(`^${day}\\s*(?:-|—|:)\\s*`, 'i')
  const content = normalized.replace(dayPattern, '').trim() || normalized
  const parts = content
    .split(/\s*(?:;|\|)\s*/)
    .map((part) => part.trim())
    .filter(Boolean)

  const meals = MEAL_PERIOD_LABELS.map((label) => {
    const exact = parts.find((part) =>
      part.toLowerCase().startsWith(label.toLowerCase()),
    )
    const withoutLabel = exact
      ? exact.replace(new RegExp(`^${label}\\s*(?:-|—|:)\\s*`, 'i'), '')
      : ''

    return withoutLabel || 'Não informado'
  })

  return { day, meals, highlight: getMealPlanHighlight(content) }
}
