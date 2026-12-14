/**
 * @fileoverview Ecrã de apresentação do plano personalizado.
 * Coordena navegação, resumo, planos e recomendações.
 */

import { useState } from 'react'
import {
  Apple,
  CheckCircle2,
  ClipboardList,
  Download,
  Dumbbell,
  Footprints,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import {
  evaluationOptions,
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
import {
  CombinedSummaryCards,
  MealPlanTable,
  RecommendationsGrid,
  SummaryDataCard,
  WorkoutPlanTable,
} from './results'

type EvaluationResultsScreenProps = {
  answers: Answers
  evaluationType: EvaluationType
  onNewEvaluation: () => void
  result: EvaluationResult
}

function EvaluationResultsScreen({
  answers,
  evaluationType,
  onNewEvaluation,
  result,
}: EvaluationResultsScreenProps) {
  // Apresenta o plano recebido e controla a secção ativa.
  const [activeSection, setActiveSection] = useState<ResultSection>('resumo')
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null)

  // Métricas calculadas e validadas pelo backend.
  const { bmi, bmiStatus, isSenior } = result.metrics
  const selectedGoal =
    goalOptions.find(({ value }) => value === answers.goal)?.label ?? '—'
  const selectedEvaluation =
    evaluationOptions.find(({ value }) => value === evaluationType)?.label ??
    '—'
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

  async function handleDownload() {
    setPdfDownloadError(null)
    setIsDownloadingPdf(true)

    try {
      await downloadPlanPdf({
        answers,
        evaluationType,
        result,
      })
    } catch (error) {
      console.error('Não foi possível gerar o PDF da avaliação.', error)
      setPdfDownloadError('Não foi possível gerar o PDF. Tente novamente.')
    } finally {
      setIsDownloadingPdf(false)
    }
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

        <SummaryDataCard
          answers={answers}
          bmi={bmi}
          bmiStatus={bmiStatus}
          evaluationType={evaluationType}
          Icon={evaluationType === 'corporal' ? Dumbbell : Apple}
          imageAlt={summaryImageAlt}
          imageSrc={summaryImage}
          isSenior={isSenior}
          result={result}
          selectedEvaluation={selectedEvaluation}
          selectedGoal={selectedGoal}
          showImage={false}
          title={
            evaluationType === 'corporal'
              ? 'Plano Corporal Personalizado'
              : 'Plano Alimentar Personalizado'
          }
        />

        <div className="mt-auto grid gap-2">
          <button
            className="evaluation-download-button inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-teal-700 px-5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800"
            onClick={handleDownload}
            disabled={isDownloadingPdf}
            type="button"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {isDownloadingPdf ? 'A preparar PDF...' : 'Descarregar Plano PDF'}
          </button>
          <button
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-teal-700 bg-white px-5 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            onClick={onNewEvaluation}
            type="button"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Nova avaliação
          </button>
        </div>
        {pdfDownloadError && (
          <p className="mt-3 text-center text-sm text-red-700" role="alert">
            {pdfDownloadError}
          </p>
        )}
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
                <p className="mt-4 mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                  Para pessoas com mais de 65 anos, os valores de referência do
                  IMC podem ser diferentes. Consulte um profissional de saúde
                  para interpretar este resultado.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  Resumo da sua Avaliação
                </h1>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="inline-flex shrink-0 items-center gap-2 rounded-md border border-teal-700 bg-white px-3 py-2 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                    onClick={onNewEvaluation}
                    type="button"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Nova avaliação
                  </button>
                  <button
                    className="inline-flex shrink-0 items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                    onClick={handleDownload}
                    disabled={isDownloadingPdf}
                    type="button"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {isDownloadingPdf ? 'A preparar PDF...' : 'Descarregar PDF'}
                  </button>
                </div>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Os seus dados e o plano personalizado gerado para si.
              </p>
              {pdfDownloadError && (
                <p className="mt-2 text-sm text-red-700" role="alert">
                  {pdfDownloadError}
                </p>
              )}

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
                  evaluationType={evaluationType}
                  Icon={evaluationType === 'corporal' ? Dumbbell : Apple}
                  imageAlt={summaryImageAlt}
                  imageSrc={summaryImage}
                  isSenior={isSenior}
                  result={result}
                  selectedEvaluation={selectedEvaluation}
                  selectedGoal={selectedGoal}
                  title={
                    evaluationType === 'corporal'
                      ? 'Plano Corporal Personalizado'
                      : 'Plano Alimentar Personalizado'
                  }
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
            </section>
          )}
        </div>
      </div>
    </section>
  )
}

export default EvaluationResultsScreen
