/**
 * @fileoverview Utilitários de apresentação para o plano semanal de treino.
 */

const weekDays = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
]

export type WorkoutDay = {
  day: string
  plan: string
  highlights: string[]
  kind: 'treino' | 'descanso' | 'cardio' | 'mobilidade'
}

export function parseWorkoutDay(entry: string, index: number): WorkoutDay {
  const normalized = entry.trim()
  const day = weekDays[index] ?? `Dia ${index + 1}`
  const dayPattern = new RegExp(`^${day}\\s*(?:-|—|:)\\s*`, 'i')
  const plan = normalized.replace(dayPattern, '').trim() || normalized
  const lowerPlan = plan.toLowerCase()

  let kind: WorkoutDay['kind'] = 'treino'
  let highlights = ['Treino estruturado', 'Acompanhamento do plano']

  if (lowerPlan.includes('descanso')) {
    kind = 'descanso'
    highlights = ['Recuperação ativa', 'Tempo para descanso']
  } else if (
    lowerPlan.includes('yoga') ||
    lowerPlan.includes('mobilidade') ||
    lowerPlan.includes('alongamento')
  ) {
    kind = 'mobilidade'
    highlights = ['Mobilidade', 'Bem-estar e flexibilidade']
  } else if (
    lowerPlan.includes('caminhada') ||
    lowerPlan.includes('bicicleta') ||
    lowerPlan.includes('cardio')
  ) {
    kind = 'cardio'
    highlights = ['Atividade cardiovascular', 'Equilíbrio e saúde']
  } else if (lowerPlan.includes('força') || lowerPlan.includes('treino')) {
    highlights = ['Treino muscular', 'Movimentos compostos']
  }

  return { day, plan, highlights, kind }
}

export function getWorkoutPlanSummary(entries: string[]) {
  const workoutDays = entries.map(parseWorkoutDay)
  const preferredHighlights = workoutDays.map(({ highlights, kind }) =>
    kind === 'mobilidade' ? highlights[1] : highlights[0],
  )
  const allHighlights = workoutDays.flatMap(({ highlights }) => highlights)

  return {
    trainingDays: workoutDays.filter(({ kind }) => kind !== 'descanso').length,
    highlights: [...new Set([...preferredHighlights, ...allHighlights])]
      .filter(Boolean)
      .slice(0, 3),
  }
}
