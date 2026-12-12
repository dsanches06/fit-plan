/**
 * @fileoverview Tabela semanal do plano de treino.
 */

import { createElement } from 'react'
import {
  BedDouble,
  CalendarDays,
  Dumbbell,
  Footprints,
  Sparkles,
} from 'lucide-react'
import { getWorkoutHighlightIcon } from '../../../utils'

type WorkoutPlanTableProps = {
  entries: string[]
  isSenior: boolean
}

type WorkoutDay = {
  day: string
  plan: string
  highlights: string[]
  kind: 'treino' | 'descanso' | 'cardio' | 'mobilidade'
}

const weekDays = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
]

// Seleciona o ícone do destaque do treino por palavras-chave.
function WorkoutHighlightIcon({ highlight }: { highlight: string }) {
  const HighlightIcon = getWorkoutHighlightIcon(highlight)

  return createElement(HighlightIcon, {
    className: 'mt-0.5 h-4 w-4 shrink-0 text-emerald-600',
    'aria-hidden': true,
  })
}

// Extrai o dia e o conteúdo de uma entrada semanal recebida pela IA.
function parseWorkoutDay(entry: string, index: number): WorkoutDay {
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

// Mostra o plano de treino como uma tabela semanal responsiva.
export function WorkoutPlanTable({
  entries,
  isSenior,
}: WorkoutPlanTableProps) {
  const workoutDays = entries.map(parseWorkoutDay)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        <CalendarDays className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-xl font-bold">
          {isSenior
            ? 'Plano Semanal de Atividade Física'
            : 'Plano Semanal de Treino'}
        </h1>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="bg-teal-50 text-xs font-bold uppercase tracking-wide text-teal-900">
              <th className="w-[22%] border border-teal-100 px-4 py-3">
                Dia da Semana
              </th>
              <th className="w-[51%] border border-teal-100 px-4 py-3">
                Plano de Treino
              </th>
              <th className="w-[27%] border border-teal-100 px-4 py-3">
                Destaques
              </th>
            </tr>
          </thead>
          <tbody>
            {workoutDays.map(({ day, plan, highlights, kind }, index) => {
              const DayIcon =
                kind === 'descanso'
                  ? BedDouble
                  : kind === 'mobilidade'
                    ? Sparkles
                    : kind === 'cardio'
                      ? Footprints
                      : Dumbbell

              return (
                <tr
                  className={index % 2 === 0 ? 'bg-white' : 'bg-teal-50/35'}
                  key={`${day}-${index}`}
                >
                  <td className="border border-slate-200 px-4 py-3 align-middle">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
                        <DayIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-bold leading-tight text-slate-900">
                        {day}
                      </span>
                    </div>
                  </td>
                  <td className="border border-slate-200 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {plan}
                  </td>
                  <td className="border border-slate-200 px-4 py-3">
                    <ul className="space-y-1.5">
                      {highlights.map((highlight) => (
                        <li
                          className="flex items-start gap-2 text-sm text-slate-700"
                          key={highlight}
                        >
                          <WorkoutHighlightIcon highlight={highlight} />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
