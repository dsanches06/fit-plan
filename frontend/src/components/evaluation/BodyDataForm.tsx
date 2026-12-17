/**
 * @fileoverview Primeira etapa do questionário.
 * Recolhe idade, sexo, altura e peso com limites de validade.
 */

import {
  getFieldValidationClassName,
  isNumberWithinRange,
} from '../../utils'
import type {
  AnswerChangeHandler,
  Answers,
} from '../../types'

type BodyDataFormProps = {
  answers: Answers
  onUpdateAnswer: AnswerChangeHandler
}

function BodyDataForm({
  answers,
  onUpdateAnswer,
}: BodyDataFormProps) {
  // Apresenta os dados corporais obrigatórios.
  const isAgeValid = isNumberWithinRange(answers.age, 18, 80)
  const isHeightValid = isNumberWithinRange(answers.height, 130, 230)
  const isWeightValid = isNumberWithinRange(answers.weight, 35, 300)

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-5">
      <label className="block text-sm font-semibold text-slate-800">
        Idade *
        <input
          aria-describedby="age-restriction"
          aria-invalid={Boolean(answers.age) && !isAgeValid}
          className={getFieldValidationClassName(
            answers.age ? isAgeValid : null,
          )}
          max="80"
          min="18"
          name="age"
          onChange={(event) =>
            onUpdateAnswer('age', event.currentTarget.value)
          }
          placeholder="Ex.: 30"
          required
          type="number"
          value={answers.age}
        />
        <span
          className="mt-1 block text-[11px] font-normal text-slate-500"
          id="age-restriction"
        >
          Apenas para adultos entre 18 e 80 anos.
        </span>
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Sexo *
        <select
          className={getFieldValidationClassName(
            answers.sex ? true : null,
          )}
          name="sex"
          onChange={(event) => onUpdateAnswer('sex', event.currentTarget.value)}
          required
          value={answers.sex}
        >
          <option value="">Selecione...</option>
          <option value="feminino">Feminino</option>
          <option value="masculino">Masculino</option>
          <option value="nao-informado">Prefiro não informar</option>
        </select>
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Altura (cm) *
        <input
          aria-describedby="height-restriction"
          aria-invalid={Boolean(answers.height) && !isHeightValid}
          className={getFieldValidationClassName(
            answers.height ? isHeightValid : null,
          )}
          max="230"
          min="130"
          name="height"
          onChange={(event) =>
            onUpdateAnswer('height', event.currentTarget.value)
          }
          placeholder="Ex.: 175"
          required
          type="number"
          value={answers.height}
        />
        <span
          className="mt-1 block text-[11px] font-normal text-slate-500"
          id="height-restriction"
        >
          Altura permitida: 130 a 230 cm (1,30 a 2,30 m).
        </span>
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Peso atual (kg) *
        <input
          aria-describedby="weight-restriction"
          aria-invalid={Boolean(answers.weight) && !isWeightValid}
          className={getFieldValidationClassName(
            answers.weight ? isWeightValid : null,
          )}
          max="300"
          min="35"
          name="weight"
          onChange={(event) =>
            onUpdateAnswer('weight', event.currentTarget.value)
          }
          placeholder="Ex.: 70"
          required
          type="number"
          value={answers.weight}
        />
        <span
          className="mt-1 block text-[11px] font-normal text-slate-500"
          id="weight-restriction"
        >
          Peso permitido: 35 a 300 kg.
        </span>
      </label>
    </div>
  )
}

export default BodyDataForm
