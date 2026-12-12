/**
 * @fileoverview Ecrã de apresentação do plano personalizado.
 * Mostra resumo, treino, alimentação e recomendações em layouts responsivos.
 */

import { useState } from 'react'
import {
  Apple,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Footprints,
  Lightbulb,
  Printer,
} from 'lucide-react'
import {
  evaluationOptions,
  goalOptions,
} from '../../types/evaluation.constants'
import alimentarPlanImage from '../../assets/plano_alimentar.png'
import combinedPlanImage from '../../assets/plano_alimentar_corporal.png'
import corporalPlanImage from '../../assets/plano_corporal.png'
import type {
  Answers,
  EvaluationResult,
  EvaluationType,
  ResultSection,
} from '../../types/evaluation'

type EvaluationResultsScreenProps = {
  answers: Answers
  evaluationType: EvaluationType
  result: EvaluationResult
}

function EvaluationResultsScreen({
  answers,
  evaluationType,
  result,
}: EvaluationResultsScreenProps) {
  const [activeSection, setActiveSection] = useState<ResultSection>('resumo')

  // Métricas derivadas dos dados enviados ao backend.
  const height = Number(answers.height)
  const weight = Number(answers.weight)
  const bodyMassIndex = weight / (height / 100) ** 2
  const isSenior = Number(answers.age) > 65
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
  const bodyMassIndexStatus = !Number.isFinite(bodyMassIndex)
    ? '—'
    : bodyMassIndex < 18.5
      ? 'Abaixo do peso'
      : bodyMassIndex <= 24.9
        ? 'Peso saudável'
        : bodyMassIndex <= 29.9
          ? 'Excesso de peso'
          : 'Obesidade'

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
              {Number.isFinite(bodyMassIndex)
                ? bodyMassIndex.toFixed(1)
                : '—'}
            </p>
            <p className="mt-1 text-[10px] font-medium text-emerald-700">
              {bodyMassIndexStatus}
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
          onClick={() => window.print()}
          type="button"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Imprimir Relatório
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
                  onClick={() => window.print()}
                  type="button"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Imprimir
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Os seus dados e o plano personalizado gerado para si.
              </p>

              <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">IMC</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {Number.isFinite(bodyMassIndex)
                        ? bodyMassIndex.toFixed(1)
                        : '—'}
                    </p>
                  </article>
                  <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                      Objetivo
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {selectedGoal}
                    </p>
                  </article>
                  <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                      Tipo de avaliação
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {selectedEvaluation}
                    </p>
                  </article>
                </div>
                <img
                  alt={summaryImageAlt}
                  className="h-full min-h-40 w-full rounded-xl object-contain"
                  src={summaryImage}
                />
              </div>
            </div>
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
