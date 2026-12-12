/**
 * @fileoverview Cartões de resumo para avaliações individuais e combinadas.
 */

import { createElement } from 'react'
import {
  Activity,
  Apple,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  Flame,
  Gauge,
  HeartPulse,
  Ruler,
  Scale,
  Target,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import alimentarPlanImage from '../../../assets/plano_alimentar.png'
import { foodPreferenceOptions } from '../../../utils'
import type { Answers, EvaluationResult } from '../../../types'

type SummaryMetricProps = {
  label: string
  value: string
  Icon: LucideIcon
}

type SummaryDataCardProps = {
  answers: Answers
  result: EvaluationResult
  bmi: number
  bmiStatus: string
  isSenior: boolean
  selectedGoal: string
  selectedEvaluation: string
  title: string
  Icon: LucideIcon
  imageSrc: string
  imageAlt: string
  showImage?: boolean
}

type CombinedSummaryCardsProps = {
  answers: Answers
  result: EvaluationResult
  selectedGoal: string
  selectedEvaluation: string
  bmi: number
  bmiStatus: string
  isSenior: boolean
}

// Apresenta uma métrica pequena dentro dos cartões de resumo.
function SummaryMetric({ label, value, Icon }: SummaryMetricProps) {
  return (
    <article className="flex min-w-0 items-center gap-2 rounded-lg border border-teal-100 bg-teal-50/60 px-2.5 py-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-teal-700 shadow-sm">
        {createElement(Icon, {
          className: 'h-4 w-4',
          'aria-hidden': true,
        })}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 break-words text-xs font-bold leading-tight text-slate-900">
          {value}
        </p>
      </div>
    </article>
  )
}

// Apresenta os dados principais numa única carta para avaliações individuais.
export function SummaryDataCard({
  answers,
  result,
  bmi,
  bmiStatus,
  isSenior,
  selectedGoal,
  selectedEvaluation,
  title,
  Icon,
  imageSrc,
  imageAlt,
  showImage = true,
}: SummaryDataCardProps) {
  const { metrics } = result

  return (
    <article className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        {createElement(showImage ? Icon : UserRound, {
          className: 'h-5 w-5',
          'aria-hidden': true,
        })}
        <h2 className="text-base font-bold">
          {showImage ? title : 'Resumo dos seus dados'}
        </h2>
      </header>

      <div className="grid gap-4 p-4">
        <div
          className={`grid gap-2.5 ${
            showImage ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {showImage ? (
            <>
              <SummaryMetric
                label="Tipo de plano"
                value={selectedEvaluation}
                Icon={ClipboardList}
              />
              <SummaryMetric
                label="Objetivo"
                value={selectedGoal}
                Icon={Target}
              />
              <SummaryMetric
                label="IMC"
                value={`${bmi.toFixed(1)} · ${bmiStatus}`}
                Icon={HeartPulse}
              />
              <SummaryMetric
                label="Calorias alvo"
                value={`${metrics.targetCalories ?? '—'} kcal`}
                Icon={Flame}
              />
              <SummaryMetric
                label="BMR"
                value={`${metrics.bmr ?? '—'} kcal`}
                Icon={Gauge}
              />
              <SummaryMetric
                label="Manutenção"
                value={`${metrics.maintenanceCalories ?? '—'} kcal`}
                Icon={Flame}
              />
              <SummaryMetric
                label="Fator atividade"
                value={metrics.activityFactor.toFixed(2)}
                Icon={Activity}
              />
              <SummaryMetric
                label="Perfil"
                value={isSenior ? 'Sénior' : 'Adulto'}
                Icon={UserRound}
              />
            </>
          ) : (
            <>
              <SummaryMetric
                label="Idade"
                value={`${answers.age} anos`}
                Icon={CalendarDays}
              />
              <SummaryMetric
                label="Altura"
                value={`${answers.height} cm`}
                Icon={Ruler}
              />
              <SummaryMetric
                label="Peso atual"
                value={`${answers.weight} kg`}
                Icon={Scale}
              />
              <SummaryMetric
                label="IMC"
                value={`${bmi.toFixed(1)} · ${bmiStatus}`}
                Icon={HeartPulse}
              />
              <SummaryMetric
                label="Calorias alvo"
                value={`${metrics.targetCalories ?? '—'} kcal`}
                Icon={Flame}
              />
              <SummaryMetric
                label="Perfil"
                value={isSenior ? 'Sénior' : 'Adulto'}
                Icon={UserRound}
              />
            </>
          )}
        </div>
        {showImage && (
          <img
            alt={imageAlt}
            className="ml-auto h-32 w-full max-w-[240px] rounded-lg object-contain"
            src={imageSrc}
          />
        )}
      </div>
    </article>
  )
}

// Mostra os resumos corporal e alimentar lado a lado para a avaliação ambas.
export function CombinedSummaryCards({
  answers,
  result,
  selectedGoal,
  selectedEvaluation,
  bmi,
  bmiStatus,
  isSenior,
}: CombinedSummaryCardsProps) {
  const { metrics } = result
  const selectedPreferences = answers.foodPreference
    .map(
      (value) =>
        foodPreferenceOptions.find((option) => option.value === value)?.label ??
        value,
    )
    .join(', ')

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
          <Dumbbell className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">
            Plano Corporal Personalizado
          </h2>
        </header>
        <div className="grid grid-cols-4 gap-2 p-4">
          <SummaryMetric
            label="Tipo de plano"
            value={selectedEvaluation}
            Icon={ClipboardList}
          />
          <SummaryMetric
            label="Objetivo"
            value={selectedGoal}
            Icon={Target}
          />
          <SummaryMetric
            label="IMC"
            value={`${bmi.toFixed(1)} · ${bmiStatus}`}
            Icon={HeartPulse}
          />
          <SummaryMetric
            label="Calorias alvo"
            value={`${metrics.targetCalories ?? '—'} kcal`}
            Icon={Flame}
          />
          <SummaryMetric
            label="BMR"
            value={`${metrics.bmr ?? '—'} kcal`}
            Icon={Gauge}
          />
          <SummaryMetric
            label="Manutenção"
            value={`${metrics.maintenanceCalories ?? '—'} kcal`}
            Icon={Flame}
          />
          <SummaryMetric
            label="Fator atividade"
            value={metrics.activityFactor.toFixed(2)}
            Icon={Activity}
          />
          <SummaryMetric
            label="Perfil"
            value={isSenior ? 'Sénior' : 'Adulto'}
            Icon={UserRound}
          />
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
          <Apple className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">
            Plano Alimentar Personalizado
          </h2>
        </header>
        <div className="grid gap-3 p-4">
          <div className="grid grid-cols-3 gap-2">
            <SummaryMetric
              label="Tipo de plano"
              value="Plano Semanal"
              Icon={ClipboardList}
            />
            <SummaryMetric
              label="Dias do plano"
              value={`${result.mealPlan.length} dias`}
              Icon={CalendarDays}
            />
            <SummaryMetric
              label="Calorias diárias"
              value={`${metrics.targetCalories ?? '—'} kcal`}
              Icon={Flame}
            />
            <SummaryMetric
              label="Preferências"
              value={selectedPreferences || 'Não informado'}
              Icon={Apple}
            />
          </div>
          <img
            alt="Plano alimentar"
            className="ml-auto h-32 w-full max-w-[220px] rounded-lg object-cover"
            src={alimentarPlanImage}
          />
        </div>
      </article>
    </div>
  )
}
