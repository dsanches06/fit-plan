/**
 * @fileoverview Cartões de resumo para avaliações individuais e combinadas.
 */

import { createElement } from 'react'
import {
  Activity,
  Apple,
  CalendarDays,
  CheckCircle2,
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
import corporalPlanImage from '../../../assets/plano_corporal.png'
import {
  foodPreferenceOptions,
  getMealPlanHighlight,
  getWorkoutPlanSummary,
  MEAL_PERIOD_LABELS,
} from '../../../utils'
import type { Answers, EvaluationResult } from '../../../types'

type SummaryMetricProps = {
  label: string
  value: string
  detail?: string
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
  evaluationType: 'corporal' | 'alimentar' | 'ambas'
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
function SummaryMetric({ label, value, detail, Icon }: SummaryMetricProps) {
  return (
    <article className="relative z-10 flex min-w-0 flex-col items-center gap-1 rounded-lg border border-teal-100 bg-teal-50/90 px-2.5 py-2 text-center sm:flex-row sm:gap-2 sm:text-left">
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
        {detail && (
          <p className="mt-0.5 break-words text-[10px] font-semibold leading-tight text-slate-700">
            {detail}
          </p>
        )}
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
  evaluationType,
  title,
  Icon,
  imageSrc,
  imageAlt,
  showImage = true,
}: SummaryDataCardProps) {
  const { metrics } = result
  const selectedPreferences =
    evaluationType === 'alimentar'
      ? answers.foodPreference.map(
          (value) =>
            foodPreferenceOptions.find((option) => option.value === value)
              ?.label ?? value,
        )
      : []
  const dietaryHighlights =
    evaluationType === 'alimentar'
      ? [...new Set(result.mealPlan.map(getMealPlanHighlight))]
      : []
  const dietarySummary = [...selectedPreferences, ...dietaryHighlights].slice(
    0,
    3,
  )
  const workoutSummary = getWorkoutPlanSummary(result.workoutPlan)
  const summaryHighlights =
    evaluationType === 'corporal'
      ? workoutSummary.highlights
      : dietarySummary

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
            showImage ? 'grid-cols-4' : 'grid-cols-2'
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
                value={bmi.toFixed(1)}
                detail={bmiStatus}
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
                value={bmi.toFixed(1)}
                detail={bmiStatus}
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
        {showImage &&
          (evaluationType !== 'ambas' ? (
            <div className="grid grid-cols-4 items-stretch gap-2.5">
              <div className="flex flex-col gap-2.5">
                <SummaryMetric
                  label={
                    evaluationType === 'corporal'
                      ? 'Total de treino'
                      : 'Total de refeições'
                  }
                  value={
                    evaluationType === 'corporal'
                      ? `${workoutSummary.trainingDays} por semana`
                      : `${MEAL_PERIOD_LABELS.length} por dia`
                  }
                  Icon={CalendarDays}
                />
                <SummaryMetric
                  label="Calorias diárias"
                  value={`${metrics.targetCalories ?? '—'} kcal`}
                  Icon={Flame}
                />
              </div>
              <section className="col-span-2 rounded-lg border border-teal-100 bg-teal-50/90 px-3 py-2">
                <h3 className="text-xs font-bold text-teal-900">
                  {evaluationType === 'corporal'
                    ? 'Preferências Corporais'
                    : 'Preferências Alimentares'}
                </h3>
                <ul className="mt-1.5 space-y-1">
                  {summaryHighlights.map((item) => (
                    <li
                      className="flex items-start gap-1.5 text-[11px] leading-tight text-slate-800"
                      key={item}
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <img
                alt={imageAlt}
                className="h-full min-h-32 w-full rounded-lg object-contain"
                src={imageSrc}
              />
            </div>
          ) : (
            <img
              alt={imageAlt}
              className="ml-auto h-32 w-full max-w-[240px] rounded-lg object-contain"
              src={imageSrc}
            />
          ))}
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
  const dietaryHighlights = [
    ...new Set(result.mealPlan.map(getMealPlanHighlight)),
  ]
  const dietarySummary = [...selectedPreferences, ...dietaryHighlights].slice(
    0,
    3,
  )
  const workoutSummary = getWorkoutPlanSummary(result.workoutPlan)

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-stretch">
      <article className="relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
          <Dumbbell className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">
            Plano Corporal Personalizado
          </h2>
        </header>
        <div className="flex-1 p-4">
          <div className="grid grid-cols-3 gap-2">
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
              value={bmi.toFixed(1)}
              detail={bmiStatus}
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
          <div className="mt-2 grid grid-cols-3 items-stretch gap-2">
            <div className="flex flex-col gap-2">
              <SummaryMetric
                label="Total de treino"
                value={`${workoutSummary.trainingDays} por semana`}
                Icon={CalendarDays}
              />
              <SummaryMetric
                label="Calorias diárias"
                value={`${metrics.targetCalories ?? '—'} kcal`}
                Icon={Flame}
              />
            </div>
            <section className="rounded-lg border border-teal-100 bg-teal-50/90 px-2 py-2">
              <h3 className="text-xs font-bold text-teal-900">
                Preferências Corporais
              </h3>
              <ul className="mt-1.5 space-y-1">
                {workoutSummary.highlights.map((item) => (
                  <li
                    className="flex items-start gap-1.5 text-[11px] leading-tight text-slate-800"
                    key={item}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <img
              alt=""
              aria-hidden="true"
              className="h-full min-h-32 w-full object-contain"
              src={corporalPlanImage}
            />
          </div>
        </div>
      </article>

      <article className="relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
          <Apple className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">
            Plano Alimentar Personalizado
          </h2>
        </header>
        <div className="relative flex-1 p-4">
          <div className="relative z-10 grid grid-cols-3 gap-2">
            <SummaryMetric
              label="Tipo de plano"
              value="Plano Semanal"
              Icon={ClipboardList}
            />
            <SummaryMetric
              label="Total de refeições"
              value={`${MEAL_PERIOD_LABELS.length} por dia`}
              Icon={CalendarDays}
            />
            <SummaryMetric
              label="Calorias diárias"
              value={`${metrics.targetCalories ?? '—'} kcal`}
              Icon={Flame}
            />
            <section className="relative z-10 col-span-3 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-end gap-2 pt-1">
              <div>
                <h3 className="text-sm font-bold text-teal-900">
                  Preferências Alimentares
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {dietarySummary.map((item) => (
                    <li
                      className="flex items-start gap-1.5 text-xs leading-tight text-slate-800"
                      key={item}
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <img
                alt=""
                aria-hidden="true"
                className="h-28 w-full self-end object-contain object-bottom opacity-90"
                src={alimentarPlanImage}
              />
            </section>
          </div>
        </div>
      </article>
    </div>
  )
}
