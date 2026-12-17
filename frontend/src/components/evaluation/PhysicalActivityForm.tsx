/**
 * @fileoverview Segunda etapa do questionário.
 * Recolhe atividade física, frequência, condições e suplementos.
 */

import YesNoSelector from './YesNoSelector'
import {
  activityTypeOptions,
  getFieldValidationClassName,
} from '../../utils'
import type {
  AnswerChangeHandler,
  Answers,
} from '../../types'

type PhysicalActivityFormProps = {
  answers: Answers
  onUpdateAnswer: AnswerChangeHandler
  onUpdateGymFrequency: (value: string) => void
  onUpdateHealthCondition: (condition: string, checked: boolean) => void
  onUpdateTrainingTypes: (types: string[]) => void
}

function PhysicalActivityForm({
  answers,
  onUpdateAnswer,
  onUpdateGymFrequency,
  onUpdateHealthCondition,
  onUpdateTrainingTypes,
}: PhysicalActivityFormProps) {
  // Apresenta atividade fora do ginásio, frequência, condições e suplementos.
  const doesNotPracticeOutsideGym = answers.practicesSport === 'nao'
  const doesNotAttendGym = answers.gymFrequency === 'nunca'
  const isWeeklyFrequencyRequired = !doesNotPracticeOutsideGym
  const attendsGym =
    Boolean(answers.gymFrequency) && !doesNotAttendGym

  return (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <YesNoSelector
        inline
        label="Pratica atividade física fora do ginásio?"
        onChange={(value) => onUpdateAnswer('practicesSport', value)}
        required
        value={answers.practicesSport}
      />

      <label className="block text-sm font-semibold text-slate-800">
        Frequência semanal fora do ginásio
        {doesNotPracticeOutsideGym ? '' : ' *'}
        <select
          className={`${getFieldValidationClassName(
            isWeeklyFrequencyRequired
              ? Boolean(answers.weeklyFrequency)
              : null,
          )} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
          disabled={doesNotPracticeOutsideGym}
          name="weeklyFrequency"
          onChange={(event) =>
            onUpdateAnswer('weeklyFrequency', event.currentTarget.value)
          }
          required={!doesNotPracticeOutsideGym}
          aria-invalid={
            isWeeklyFrequencyRequired && !answers.weeklyFrequency
          }
          value={answers.weeklyFrequency}
        >
          <option value="">Selecione...</option>
          <option value="1-2">1 a 2 vezes</option>
          <option value="3-4">3 a 4 vezes</option>
          <option value="5-6">5 a 6 vezes</option>
          <option value="diaria">Todos os dias</option>
        </select>
      </label>

      <label className="block text-sm font-semibold text-slate-800 sm:col-start-1 sm:row-start-2">
        Frequência de ginásio *
        <select
          className={getFieldValidationClassName(
            Boolean(answers.gymFrequency),
          )}
          aria-invalid={!answers.gymFrequency}
          name="gymFrequency"
          onChange={(event) => onUpdateGymFrequency(event.currentTarget.value)}
          required
          value={answers.gymFrequency}
        >
          <option value="">Selecione...</option>
          <option value="nunca">Nunca</option>
          <option value="1-2">1 a 2 vezes por semana</option>
          <option value="3-4">3 a 4 vezes por semana</option>
          <option value="5+">5 ou mais vezes por semana</option>
        </select>
      </label>

      <div className="sm:col-start-1 sm:row-start-3">
        <YesNoSelector
          inline
          label="Uso de suplementos?"
          onChange={(value) => onUpdateAnswer('usesSupplements', value)}
          value={answers.usesSupplements}
        />
      </div>

      <fieldset className="min-w-0 sm:col-start-2 sm:row-span-3 sm:row-start-2">
        <legend className="text-sm font-semibold text-slate-800">
          Tipos de atividade física
        </legend>
        <p className="mt-1 text-xs text-slate-600">
          Pode selecionar várias opções. Musculação, cardio, funcional, yoga,
          esteira e fitness são atividades de ginásio; caminhada é feita fora.
          “Outro” pode ser usado para qualquer local.
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {activityTypeOptions.map(({ value, label, requiresGym }) => {
            const isDisabled = requiresGym
              ? !attendsGym
              : value === 'caminhada'
                ? answers.practicesSport !== 'sim'
                : value === 'outro'
                  ? !attendsGym && answers.practicesSport !== 'sim'
                  : false

            return (
              <label
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-sm ${
                  isDisabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    : 'cursor-pointer border-slate-300 bg-white/90 text-slate-800 hover:border-teal-700'
                }`}
                key={value}
              >
                <input
                  checked={answers.trainingType.includes(value)}
                  className="h-4 w-4 accent-teal-700"
                  disabled={isDisabled}
                  name="trainingType"
                  onChange={(event) => {
                    const selectedTypes = event.currentTarget.checked
                      ? [...answers.trainingType, value]
                      : answers.trainingType.filter(
                          (trainingType) => trainingType !== value,
                        )

                    onUpdateTrainingTypes(selectedTypes)
                  }}
                  type="checkbox"
                  value={value}
                />
                {label}
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="min-w-0 sm:col-start-1 sm:row-start-4">
        <legend className="text-sm font-semibold text-slate-800">
          Condições relevantes:
        </legend>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          {['Alergias', 'Diabetes', 'Outras'].map((condition) => (
            <label
              className="inline-flex items-center gap-1.5 text-xs text-slate-700"
              key={condition}
            >
              <input
                checked={answers.healthConditions.includes(condition)}
                className="h-4 w-4 accent-teal-700"
                onChange={(event) =>
                  onUpdateHealthCondition(
                    condition,
                    event.currentTarget.checked,
                  )
                }
                type="checkbox"
              />
              {condition}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export default PhysicalActivityForm
