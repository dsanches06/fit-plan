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

  const mealMarkerPattern =
    /pequeno\s*[-–—]?\s*almoço|lanche\s+da\s+tarde|almoço|jantar/gi
  const mealMatches = Array.from(content.matchAll(mealMarkerPattern))
  const meals = ['Não informado', 'Não informado', 'Não informado', 'Não informado']

  mealMatches.forEach((match, matchIndex) => {
    const marker = match[0].toLowerCase()
    const mealIndex =
      marker.startsWith('pequeno') ? 0
        : marker.startsWith('lanche') ? 2
          : marker === 'almoço' ? 1
            : 3
    const valueStart = (match.index ?? 0) + match[0].length
    const valueEnd =
      mealMatches[matchIndex + 1]?.index ?? content.length
    const value = content
      .slice(valueStart, valueEnd)
      .replace(/^\s*(?:[-–—,:;]|\||\r?\n)\s*/, '')
      .replace(/\s*(?:;|\||\r?\n)\s*$/, '')
      .replace(/\s{2,}/g, ' ')
      .trim()

    if (value) meals[mealIndex] = value
  })

  return { day, meals, highlight: getMealPlanHighlight(content) }
}
