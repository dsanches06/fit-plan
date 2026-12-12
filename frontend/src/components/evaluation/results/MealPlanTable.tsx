/**
 * @fileoverview Tabela semanal do plano alimentar.
 */

import { createElement } from 'react'
import {
  Apple,
  CalendarDays,
  CheckCircle2,
  Salad,
  Star,
} from 'lucide-react'

type MealPlanTableProps = {
  entries: string[]
}

type MealDay = {
  day: string
  meals: string[]
  highlight: string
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

const mealLabels = [
  'Pequeno-almoço',
  'Almoço',
  'Lanche',
  'Jantar',
]

const mealIcons = [Apple, Salad, Apple, Apple]

// Extrai os momentos alimentares de uma entrada semanal da IA.
function parseMealDay(entry: string, index: number): MealDay {
  const normalized = entry.trim()
  const day = weekDays[index] ?? `Dia ${index + 1}`
  const dayPattern = new RegExp(`^${day}\\s*(?:-|—|:)\\s*`, 'i')
  const content = normalized.replace(dayPattern, '').trim() || normalized
  const parts = content
    .split(/\s*(?:;|\|)\s*/)
    .map((part) => part.trim())
    .filter(Boolean)

  const meals = mealLabels.map((label) => {
    const exact = parts.find((part) =>
      part.toLowerCase().startsWith(label.toLowerCase()),
    )
    const withoutLabel = exact
      ? exact.replace(new RegExp(`^${label}\\s*(?:-|—|:)\\s*`, 'i'), '')
      : ''

    return withoutLabel || 'Não informado'
  })

  const lowerContent = content.toLowerCase()
  const highlight = lowerContent.includes('hidrata')
    ? 'Hidratação'
    : lowerContent.includes('proteína')
      ? 'Proteína de qualidade'
      : lowerContent.includes('fruta')
        ? 'Mais frutas e vegetais'
        : lowerContent.includes('equilibr')
          ? 'Refeições equilibradas'
          : 'Plano equilibrado'

  return { day, meals, highlight }
}

// Mostra o plano alimentar como uma tabela semanal responsiva.
export function MealPlanTable({ entries }: MealPlanTableProps) {
  const mealDays = entries.map(parseMealDay)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        <Apple className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-xl font-bold">Plano Semanal Alimentar</h1>
      </header>

      <div className="w-full overflow-hidden">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="bg-teal-50 text-xs font-bold uppercase tracking-wide text-teal-900">
              <th className="w-[16%] border border-teal-100 px-2 py-3 text-[9px]">
                <span className="flex items-center justify-center gap-1">
                  <CalendarDays
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  Dia da Semana
                </span>
              </th>
              {mealLabels.map((label, index) => (
                <th
                  className="w-[17.5%] border border-teal-100 px-2 py-3 text-[9px]"
                  key={label}
                >
                  <span className="flex items-center justify-center gap-1">
                    {createElement(mealIcons[index], {
                      className: 'h-4 w-4 shrink-0',
                      'aria-hidden': true,
                    })}
                    {label}
                  </span>
                </th>
              ))}
              <th className="w-[14%] border border-teal-100 px-2 py-3 text-[9px]">
                <span className="flex items-center justify-center gap-1">
                  <Star className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Destaques
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {mealDays.map(({ day, meals, highlight }, index) => (
              <tr
                className={index % 2 === 0 ? 'bg-white' : 'bg-teal-50/35'}
                key={`${day}-${index}`}
              >
                <td className="border border-slate-200 px-2 py-2 align-middle">
                  <span className="text-sm font-bold text-slate-900">
                    {day}
                  </span>
                </td>
                {meals.map((meal, mealIndex) => (
                  <td
                    className="border border-slate-200 px-2 py-2 align-top text-[11px] leading-tight text-slate-700"
                    key={`${day}-${mealLabels[mealIndex]}`}
                  >
                    {meal}
                  </td>
                ))}
                <td className="border border-slate-200 px-2 py-2">
                  <div className="flex items-start gap-1.5 text-[11px] leading-tight text-slate-700">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
