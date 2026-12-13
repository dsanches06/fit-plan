/**
 * @fileoverview Modal para escolher corporal, alimentar ou ambas.
 * Ajusta a descrição corporal para utilizadores com mais de 65 anos.
 */

import {
  Apple,
  ArrowRight,
  ClipboardList,
  Dumbbell,
  UserRound,
} from 'lucide-react'
import { evaluationOptions } from '../../utils'
import type { EvaluationType } from '../../types'

type EvaluationTypeModalProps = {
  evaluationType: EvaluationType
  isSenior: boolean
  onChange: (value: EvaluationType) => void
  onCancel: () => void
  onProceed: () => void
}

function EvaluationTypeModal({
  evaluationType,
  isSenior,
  onChange,
  onCancel,
  onProceed,
}: EvaluationTypeModalProps) {
  // Ajusta a descrição corporal para utilizadores séniores.
  // Utilizadores séniores recebem uma descrição de atividade mais leve.
  const options = evaluationOptions.map((option) => {
    if (!isSenior || option.value === 'alimentar') {
      return option
    }

    return {
      ...option,
      description:
        option.value === 'corporal'
          ? 'Plano de atividade leve (caminhada, esteira ou yoga)'
          : 'Atividade física + alimentação',
    }
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div
        aria-labelledby="evaluation-modal-title"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        role="dialog"
      >
        <ClipboardList
          className="mx-auto h-8 w-8 text-teal-800"
          aria-hidden="true"
        />
        <h2
          className="mt-3 text-center text-lg font-bold text-slate-900"
          id="evaluation-modal-title"
        >
          Selecionar Tipo de Avaliação
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600">
          {isSenior
            ? 'A avaliação corporal pode focar atividades leves, como caminhada, esteira ou yoga.'
            : 'Escolha o tipo de avaliação que pretende receber:'}
        </p>

        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Tipo de avaliação</legend>
          {options.map(({ value, label, description }) => {
            const isSelected = evaluationType === value

            return (
              <label
                className={`evaluation-type-card flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
                key={value}
              >
                <input
                  checked={isSelected}
                  className="sr-only"
                  name="evaluationType"
                  onChange={() => onChange(value)}
                  type="radio"
                  value={value}
                />
                <span className="flex w-10 shrink-0 items-center justify-center gap-1 text-teal-700">
                  {value === 'corporal' ? (
                    <UserRound className="h-6 w-6" aria-hidden="true" />
                  ) : value === 'alimentar' ? (
                    <Apple className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <>
                      <Dumbbell className="h-5 w-5" aria-hidden="true" />
                      <Apple className="h-5 w-5" aria-hidden="true" />
                    </>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900">
                    {label}
                  </span>
                  <span className="block text-xs text-slate-600">
                    ({description})
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? 'border-teal-700 bg-teal-700'
                      : 'border-slate-400'
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
              </label>
            )
          })}
        </fieldset>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            className="inline-flex h-11 items-center justify-center rounded-full border border-teal-700 bg-white text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50"
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal-700 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
            onClick={onProceed}
            type="button"
          >
            Prosseguir
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default EvaluationTypeModal
