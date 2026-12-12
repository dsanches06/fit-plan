/**
 * @fileoverview Segunda etapa do questionário.
 * Recolhe atividade física, frequência, condições e suplementos.
 */

import YesNoSelector from './YesNoSelector'
import { fieldClassName } from '../../utils'
import type {
  AnswerChangeHandler,
  Answers,
} from '../../types'

type PhysicalActivityFormProps = {
  answers: Answers
  onUpdateAnswer: AnswerChangeHandler
  onUpdateGymFrequency: (value: string) => void
  onUpdateHealthCondition: (condition: string, checked: boolean) => void
}

function PhysicalActivityForm({
  answers,
  onUpdateAnswer,
  onUpdateGymFrequency,
  onUpdateHealthCondition,
}: PhysicalActivityFormProps) {
  // Apresenta atividade, frequência, condições e suplementos.
  // Quando não pratica atividade, a frequência semanal fica desativada.
  const doesNotPracticeSport = answers.practicesSport === 'nao'

  return (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <YesNoSelector
        label="Pratica atividade física?"
        onChange={(value) => onUpdateAnswer('practicesSport', value)}
        value={answers.practicesSport}
      />

      <label className="block text-sm font-semibold text-slate-800">
        Frequência semanal{doesNotPracticeSport ? '' : ' *'}
        <select
          className={`${fieldClassName} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
          disabled={doesNotPracticeSport}
          name="weeklyFrequency"
          onChange={(event) =>
            onUpdateAnswer('weeklyFrequency', event.currentTarget.value)
          }
          required={!doesNotPracticeSport}
          value={answers.weeklyFrequency}
        >
          <option value="">Selecione...</option>
          <option value="0">Nenhuma atividade</option>
          <option value="1-2">1 a 2 vezes</option>
          <option value="3-4">3 a 4 vezes</option>
          <option value="5-6">5 a 6 vezes</option>
          <option value="diaria">Todos os dias</option>
        </select>
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Frequência de ginásio *
        <select
          className={fieldClassName}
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

      <label className="block text-sm font-semibold text-slate-800">
        Tipo de atividade
        <select
          className={fieldClassName}
          name="trainingType"
          onChange={(event) =>
            onUpdateAnswer('trainingType', event.currentTarget.value)
          }
          value={answers.trainingType}
        >
          <option value="">Selecione...</option>
          <option value="musculacao">Musculação</option>
          <option value="cardio">Cardio</option>
          <option value="funcional">Treino funcional</option>
          <option value="yoga">Yoga</option>
          <option value="esteira">Esteira</option>
          <option value="caminhada">Caminhada</option>
          <option value="outro">Outro</option>
        </select>
      </label>

      <fieldset className="min-w-0">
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

      <YesNoSelector
        inline
        label="Uso de suplementos?"
        onChange={(value) => onUpdateAnswer('usesSupplements', value)}
        value={answers.usesSupplements}
      />
    </div>
  )
}

export default PhysicalActivityForm
