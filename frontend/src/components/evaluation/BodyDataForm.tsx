import { fieldClassName } from '../../types/evaluation.constants'
import type {
  AnswerChangeHandler,
  Answers,
} from '../../types/evaluation'

type BodyDataFormProps = {
  answers: Answers
  onUpdateAnswer: AnswerChangeHandler
}

function BodyDataForm({
  answers,
  onUpdateAnswer,
}: BodyDataFormProps) {
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      <label className="block text-sm font-semibold text-slate-800">
        Idade *
        <input
          className={fieldClassName}
          max="120"
          min="1"
          name="age"
          onChange={(event) =>
            onUpdateAnswer('age', event.currentTarget.value)
          }
          placeholder="Ex.: 30"
          required
          type="number"
          value={answers.age}
        />
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Sexo *
        <select
          className={fieldClassName}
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
          className={fieldClassName}
          max="250"
          min="50"
          name="height"
          onChange={(event) =>
            onUpdateAnswer('height', event.currentTarget.value)
          }
          placeholder="Ex.: 175"
          required
          type="number"
          value={answers.height}
        />
      </label>

      <label className="block text-sm font-semibold text-slate-800">
        Peso atual (kg) *
        <input
          className={fieldClassName}
          max="350"
          min="20"
          name="weight"
          onChange={(event) =>
            onUpdateAnswer('weight', event.currentTarget.value)
          }
          placeholder="Ex.: 70"
          required
          type="number"
          value={answers.weight}
        />
      </label>
    </div>
  )
}

export default BodyDataForm
