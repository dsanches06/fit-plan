/**
 * @fileoverview Ecrã de apresentação do plano personalizado.
 * Mostra resumo, treino, alimentação e recomendações em layouts responsivos.
 */

import { createElement, useState } from 'react'
import {
  Apple,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Download,
  Footprints,
  Lightbulb,
  Salad,
  Sparkles,
} from 'lucide-react'
import {
  evaluationOptions,
  foodPreferenceOptions,
  getRecommendationIcon,
  getWorkoutHighlightIcon,
  goalOptions,
} from '../../utils'
import alimentarPlanImage from '../../assets/plano_alimentar.png'
import combinedPlanImage from '../../assets/plano_alimentar_corporal.png'
import corporalPlanImage from '../../assets/plano_corporal.png'
import { downloadPlanPdf } from '../../services'
import type {
  Answers,
  EvaluationResult,
  EvaluationType,
  ResultSection,
} from '../../types'

type EvaluationResultsScreenProps = {
  answers: Answers
  evaluationType: EvaluationType
  result: EvaluationResult
}

// Apresenta os dados principais numa única carta para avaliações individuais.
function SummaryDataCard({
  answers,
  result,
  bmi,
  bmiStatus,
  isSenior,
  imageSrc,
  imageAlt,
}: SummaryDataCardProps) {
  const { metrics } = result

  return (
    <article className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        <ClipboardList className="h-5 w-5" aria-hidden="true" />
        <h2 className="text-base font-bold">Resumo dos seus dados</h2>
      </header>

      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <SummaryMetric label="Idade" value={`${answers.age} anos`} />
          <SummaryMetric label="Altura" value={`${answers.height} cm`} />
          <SummaryMetric label="Peso atual" value={`${answers.weight} kg`} />
          <SummaryMetric
            label="IMC"
            value={`${bmi.toFixed(1)} · ${bmiStatus}`}
          />
          <SummaryMetric
            label="Calorias alvo"
            value={`${metrics.targetCalories ?? '—'} kcal`}
          />
          <SummaryMetric
            label="Perfil"
            value={isSenior ? 'Sénior' : 'Adulto'}
          />
        </div>
        <img
          alt={imageAlt}
          className="h-full min-h-40 w-full rounded-lg object-contain"
          src={imageSrc}
        />
      </div>
    </article>
  )
}

type SummaryMetricProps = {
  label: string
  value: string
}

// Apresenta uma métrica pequena dentro dos cartões de resumo.
function SummaryMetric({ label, value }: SummaryMetricProps) {
  return (
    <article className="rounded-lg border border-teal-100 bg-teal-50/60 px-3 py-2.5">
      <p className="text-[10px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold leading-tight text-slate-900">
        {value}
      </p>
    </article>
  )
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

type SummaryDataCardProps = {
  answers: Answers
  result: EvaluationResult
  bmi: number
  bmiStatus: string
  isSenior: boolean
  imageSrc: string
  imageAlt: string
}

type WorkoutPlanTableProps = {
  entries: string[]
  isSenior: boolean
}

type MealPlanTableProps = {
  entries: string[]
}

type RecommendationsGridProps = {
  recommendations: string[]
}

type WorkoutHighlightIconProps = {
  highlight: string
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

const mealLabels = [
  'Pequeno-almoço',
  'Almoço',
  'Lanche',
  'Jantar',
]

const mealIcons = [Apple, Salad, Apple, Apple]

// Seleciona o ícone do destaque do treino por palavras-chave.
function WorkoutHighlightIcon({
  highlight,
}: WorkoutHighlightIconProps) {
  const HighlightIcon = getWorkoutHighlightIcon(highlight)

  return createElement(HighlightIcon, {
    className: 'mt-0.5 h-4 w-4 shrink-0 text-emerald-600',
    'aria-hidden': true,
  })
}

type MealDay = {
  day: string
  meals: string[]
  highlight: string
}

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
function WorkoutPlanTable({ entries, isSenior }: WorkoutPlanTableProps) {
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

// Mostra o plano alimentar como uma tabela semanal responsiva.
function MealPlanTable({ entries }: MealPlanTableProps) {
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
                Dia da Semana
              </th>
              {mealLabels.map((label) => (
                <th
                  className="w-[17.5%] border border-teal-100 px-2 py-3 text-[9px]"
                  key={label}
                >
                  {label}
                </th>
              ))}
              <th className="w-[14%] border border-teal-100 px-2 py-3 text-[9px]">
                Destaques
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
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
                      <CalendarDays className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {day}
                    </span>
                  </div>
                </td>
                {meals.map((meal, mealIndex) => {
                  const MealIcon = mealIcons[mealIndex]

                  return (
                    <td
                      className="border border-slate-200 px-2 py-2 align-top text-[11px] leading-tight text-slate-700"
                      key={`${day}-${mealLabels[mealIndex]}`}
                    >
                      <div className="mb-1 flex items-center gap-1 text-teal-800">
                        <MealIcon
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[9px] font-bold uppercase">
                          {mealLabels[mealIndex]}
                        </span>
                      </div>
                      {meal}
                    </td>
                  )
                })}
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

// Mostra cada recomendação num cartão com ícone escolhido por palavras-chave.
function RecommendationsGrid({
  recommendations,
}: RecommendationsGridProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        <Lightbulb className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-xl font-bold">Recomendações</h1>
      </header>

      <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
        {recommendations.map((recommendation, index) => {
          const RecommendationIcon =
            getRecommendationIcon(recommendation)

          return (
            <article
              className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-5 text-center"
              key={`${recommendation}-${index}`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <RecommendationIcon
                  className="h-7 w-7"
                  aria-hidden="true"
                />
              </span>
              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-800">
                {recommendation}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

// Mostra os resumos corporal e alimentar lado a lado para a avaliação ambas.
function CombinedSummaryCards({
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
    <div className="mt-6 grid gap-4 xl:grid-cols-2">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
          <Dumbbell className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">
            Plano Corporal Personalizado
          </h2>
        </header>
        <div className="grid grid-cols-2 gap-2.5 p-4">
          <SummaryMetric
            label="Tipo de plano"
            value={selectedEvaluation}
          />
          <SummaryMetric label="Objetivo" value={selectedGoal} />
          <SummaryMetric
            label="IMC"
            value={`${bmi.toFixed(1)} · ${bmiStatus}`}
          />
          <SummaryMetric
            label="Calorias alvo"
            value={`${metrics.targetCalories ?? '—'} kcal`}
          />
          <SummaryMetric
            label="BMR"
            value={`${metrics.bmr ?? '—'} kcal`}
          />
          <SummaryMetric
            label="Manutenção"
            value={`${metrics.maintenanceCalories ?? '—'} kcal`}
          />
          <SummaryMetric
            label="Fator atividade"
            value={metrics.activityFactor.toFixed(2)}
          />
          <SummaryMetric
            label="Perfil"
            value={isSenior ? 'Sénior' : 'Adulto'}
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
        <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_160px]">
          <div className="grid grid-cols-2 gap-2.5">
            <SummaryMetric label="Tipo de plano" value="Plano Semanal" />
            <SummaryMetric
              label="Dias do plano"
              value={`${result.mealPlan.length} dias`}
            />
            <SummaryMetric
              label="Calorias diárias"
              value={`${metrics.targetCalories ?? '—'} kcal`}
            />
            <SummaryMetric
              label="Preferências"
              value={selectedPreferences || 'Não informado'}
            />
          </div>
          <img
            alt="Plano alimentar"
            className="h-full min-h-32 w-full rounded-lg object-cover"
            src={alimentarPlanImage}
          />
        </div>
      </article>
    </div>
  )
}

function EvaluationResultsScreen({
  answers,
  evaluationType,
  result,
}: EvaluationResultsScreenProps) {
  // Apresenta o plano recebido e controla a secção ativa.
  const [activeSection, setActiveSection] = useState<ResultSection>('resumo')

  // Métricas calculadas e validadas pelo backend.
  const { bmi, bmiStatus, isSenior } = result.metrics
  const selectedGoal =
    goalOptions.find(({ value }) => value === answers.goal)?.label ?? '—'
  const selectedEvaluation =
    evaluationOptions.find(({ value }) => value === evaluationType)?.label ??
    '—'
  const selectedEvaluationDescription =
    evaluationOptions.find(({ value }) => value === evaluationType)
      ?.description ?? '—'
  const summaryImage =
    evaluationType === 'corporal'
      ? corporalPlanImage
      : evaluationType === 'alimentar'
        ? alimentarPlanImage
        : combinedPlanImage
  const summaryImageAlt =
    evaluationType === 'corporal'
      ? 'Plano corporal'
      : evaluationType === 'alimentar'
        ? 'Plano alimentar'
        : 'Plano alimentar e corporal'
  // Secções disponíveis dependem do tipo de avaliação escolhido.
  const sections = [
    { id: 'resumo' as const, label: 'Resumo', Icon: ClipboardList },
    ...(evaluationType !== 'alimentar'
      ? [
          {
            id: 'treino' as const,
            label: isSenior ? 'Plano de Atividade Física' : 'Plano de Treino',
            Icon: isSenior ? Footprints : Dumbbell,
          },
        ]
      : []),
    ...(evaluationType !== 'corporal'
      ? [{ id: 'alimentar' as const, label: 'Plano Alimentar', Icon: Apple }]
      : []),
    {
      id: 'recomendacoes' as const,
      label: 'Recomendações',
      Icon: Lightbulb,
    },
  ]
  const activeSectionLabel =
    sections.find(({ id }) => id === activeSection)?.label ?? 'Resultado'
  const activeSectionItems =
    activeSection === 'treino'
      ? result.workoutPlan
      : activeSection === 'alimentar'
        ? result.mealPlan
        : result.recommendations

  function handleDownload() {
    // Gera o PDF com o tipo de plano selecionado.
    downloadPlanPdf({
      answers,
      evaluationType,
      result,
    })
  }

  return (
    <section className="flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
      {/* Apresentação mobile */}
      <div className="flex flex-1 flex-col px-4 py-6 lg:hidden">
        <div className="text-center" role="status">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold leading-tight text-slate-900">
            Avaliação concluída
            <br />
            com sucesso!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Aqui está o seu plano personalizado.
          </p>
        </div>

        <h2 className="mt-6 text-base font-bold text-slate-900">
          Resumo da sua Avaliação
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <article className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm">
            <p className="text-xs font-medium text-slate-600">IMC</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">
              {bmi.toFixed(1)}
            </p>
            <p className="mt-1 text-[10px] font-medium text-emerald-700">
              {bmiStatus}
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm">
            <p className="text-xs font-medium text-slate-600">Objetivo</p>
            <p className="mt-1 text-xs font-bold leading-tight text-slate-900">
              {selectedGoal}
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm">
            <p className="text-xs font-medium text-slate-600">Plano</p>
            <p className="mt-1 text-xs font-bold leading-tight text-slate-900">
              {selectedEvaluationDescription}
            </p>
          </article>
        </div>

        <button
          className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-teal-700 px-5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800"
          onClick={handleDownload}
          type="button"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Descarregar Plano PDF
        </button>
      </div>

      {/* Apresentação desktop com navegação lateral */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        <aside className="w-44 shrink-0 border-r border-slate-200 bg-slate-50 p-3 sm:w-52 sm:p-4">
          <nav aria-label="Secções do resultado" className="space-y-1">
            {sections.map(({ id, label, Icon }) => {
              const isActive = activeSection === id

              return (
                <button
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-200'
                  }`}
                  key={id}
                  onClick={() => setActiveSection(id)}
                  type="button"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-7">
          {activeSection === 'resumo' ? (
            <div className="mx-auto max-w-5xl">
              <div
                className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900"
                role="status"
              >
                <CheckCircle2
                  className="h-6 w-6 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    A sua avaliação foi concluída!
                  </p>
                  <p className="text-sm text-emerald-800">
                    Consulte abaixo o resumo e as secções do seu plano.
                  </p>
                </div>
              </div>

              {isSenior && (
                <p className="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                  Para pessoas com mais de 65 anos, os valores de referência do
                  IMC podem ser diferentes. Consulte um profissional de saúde
                  para interpretar este resultado.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  Resumo da sua Avaliação
                </h1>
                <button
                  className="inline-flex shrink-0 items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                  onClick={handleDownload}
                  type="button"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Descarregar PDF
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Os seus dados e o plano personalizado gerado para si.
              </p>

              {evaluationType === 'ambas' ? (
                <CombinedSummaryCards
                  answers={answers}
                  bmi={bmi}
                  bmiStatus={bmiStatus}
                  isSenior={isSenior}
                  result={result}
                  selectedEvaluation={selectedEvaluation}
                  selectedGoal={selectedGoal}
                />
              ) : (
                <SummaryDataCard
                  answers={answers}
                  bmi={bmi}
                  bmiStatus={bmiStatus}
                  imageAlt={summaryImageAlt}
                  imageSrc={summaryImage}
                  isSenior={isSenior}
                  result={result}
                />
              )}
            </div>
          ) : activeSection === 'treino' ? (
            <WorkoutPlanTable
              entries={result.workoutPlan}
              isSenior={isSenior}
            />
          ) : activeSection === 'alimentar' ? (
            <MealPlanTable entries={result.mealPlan} />
          ) : activeSection === 'recomendacoes' ? (
            <RecommendationsGrid
              recommendations={result.recommendations}
            />
          ) : (
            <section className="mx-auto max-w-4xl">
              <h1 className="text-2xl font-bold text-slate-900">
                {activeSectionLabel}
              </h1>
              <ul className="mt-5 space-y-3">
                {activeSectionItems.map((item, index) => (
                  <li
                    className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm"
                    key={`${activeSection}-${index}`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  )
}

export default EvaluationResultsScreen
