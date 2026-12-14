/**
 * @fileoverview Ecrã exibido enquanto o backend gera a avaliação.
 * Apresenta um estado de espera e opções de recuperação em caso de erro.
 */

import { ArrowLeft, Brain, Check, RotateCcw } from 'lucide-react'

type EvaluationPreparationScreenProps = {
  hasError: boolean
  errorMessage: string
  isTakingLong: boolean
  onRetry: () => void
  onEditAnswers: () => void
}

function EvaluationPreparationScreen({
  hasError,
  errorMessage,
  isTakingLong,
  onRetry,
  onEditAnswers,
}: EvaluationPreparationScreenProps) {
  if (hasError) {
    return (
      <section
        className="flex min-h-[60vh] flex-1 items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 shadow-md sm:p-10"
        role="alert"
      >
        <div className="max-w-xl text-center">
          <h1 className="text-2xl font-bold text-red-900">
            Não foi possível gerar a avaliação
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-red-800">
            {errorMessage} As suas respostas continuam guardadas. Pode tentar
            novamente ou voltar ao questionário para alterar o tipo de
            avaliação.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              onClick={onRetry}
              type="button"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Tentar novamente
            </button>
            <button
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-teal-700 bg-white px-5 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              onClick={onEditAnswers}
              type="button"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao questionário
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="relative flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-6 shadow-md sm:p-10">
      {/* Estado de espera da resposta completa do backend */}
      <div
        className="flex flex-1 flex-col items-center justify-center text-center"
        role="status"
      >
        <div className="relative mx-auto h-20 w-20">
          <span
            className="absolute inset-0 animate-spin rounded-full border-4 border-emerald-500 border-r-slate-200"
            aria-hidden="true"
          />
          <Brain
            className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 text-teal-800"
            aria-hidden="true"
          />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          A sua avaliação está a ser preparada...
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-justify text-sm leading-relaxed text-slate-700">
          A IA está a analisar as suas respostas e a preparar o seu plano
          personalizado.
        </p>
        {isTakingLong && (
          <p className="mx-auto mt-4 max-w-2xl rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
            O serviço de IA está a demorar mais do que o habitual. Se um modelo
            estiver indisponível, tentaremos automaticamente os modelos
            alternativos antes de apresentar uma falha. Aguarde, por favor.
          </p>
        )}
        <ol
          className="mx-auto mt-8 flex w-full max-w-2xl"
          aria-label="Etapas da avaliação"
        >
          {['Analisar dados', 'Preparar plano', 'Finalizar avaliação'].map(
            (label, index) => {
              const isCompleted = index < 2

              return (
                <li
                  className="relative flex flex-1 flex-col items-center"
                  key={label}
                >
                  {index < 2 && (
                    <span
                      className={`absolute left-1/2 top-3 z-0 h-px w-full ${
                        index === 0 ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold ${
                      isCompleted
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      3
                    )}
                  </span>
                  <span
                    className={`mt-2 text-center text-xs font-medium ${
                      isCompleted ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </li>
              )
            },
          )}
        </ol>
      </div>
    </div>
  )
}

export default EvaluationPreparationScreen
