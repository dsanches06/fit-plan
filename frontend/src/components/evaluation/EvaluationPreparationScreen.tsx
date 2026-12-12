/**
 * @fileoverview Ecrã exibido enquanto o backend gera a avaliação.
 * Apresenta um estado de espera e uma mensagem de erro com redirecionamento.
 */

import { Brain, Check } from 'lucide-react'

type EvaluationPreparationScreenProps = {
  hasError: boolean
  redirectSeconds: number
}

function EvaluationPreparationScreen({
  hasError,
  redirectSeconds,
}: EvaluationPreparationScreenProps) {
  // Apresenta espera ou erro enquanto a API gera o plano.
  return (
    <div className="relative flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-6 shadow-md sm:p-10">
      {/* Aviso mostrado quando a API falha */}
      {hasError && (
        <div
          className="absolute left-1/2 top-4 z-20 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-lg"
          role="alert"
        >
          <strong className="font-semibold">IA indisponível.</strong>{' '}
          A avaliação não foi concluída. Vai regressar à página inicial em{' '}
          {redirectSeconds} segundos.
        </div>
      )}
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
