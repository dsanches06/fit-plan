import { Check, Info } from 'lucide-react'
import {
  foodPreferenceOptions,
  goalOptions,
} from '../../types/evaluation.constants'
import type {
  AnswerChangeHandler,
  Answers,
} from '../../types/evaluation'

type GoalPreferencesFormProps = {
  answers: Answers
  canContinue: boolean
  onUpdateAnswer: AnswerChangeHandler
  onUpdateFoodPreference: (preference: string, checked: boolean) => void
}

function GoalPreferencesForm({
  answers,
  canContinue,
  onUpdateAnswer,
  onUpdateFoodPreference,
}: GoalPreferencesFormProps) {
  const hasFoodAllergies = answers.healthConditions.includes('Alergias')
  const hasDiabetes = answers.healthConditions.includes('Diabetes')
  const hasNoDietaryRestrictions =
    answers.foodPreference.includes('sem-restricoes')
  const hasVegetarianPreference =
    answers.foodPreference.includes('vegetariana')
  const hasVeganPreference = answers.foodPreference.includes('vegana')
  const hasOtherDietaryPreference = answers.foodPreference.some(
    (preference) => preference !== 'sem-restricoes',
  )

  return (
    <div className="grid gap-5">
      <fieldset className="min-w-0 max-w-[860px]">
        <legend className="sr-only">
          Qual é o seu principal objetivo? *
        </legend>
        <div className="grid gap-4 sm:grid-cols-3">
          {goalOptions.map(
            ({ value, label, description, Icon, isFilled }) => {
              const isSelected = answers.goal === value

              return (
                <label
                  className={`relative flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-4 text-center transition focus-within:ring-2 focus-within:ring-teal-700/40 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/90 shadow-sm'
                      : 'border-slate-200 bg-white/80 hover:border-teal-500 hover:bg-white'
                  }`}
                  key={value}
                >
                  <input
                    checked={isSelected}
                    className="sr-only"
                    name="goal"
                    onChange={(event) =>
                      onUpdateAnswer('goal', event.currentTarget.value)
                    }
                    required
                    type="radio"
                    value={value}
                  />
                  <Icon
                    aria-hidden="true"
                    className="mb-2 h-6 w-6 text-slate-900"
                    fill={isFilled ? 'currentColor' : 'none'}
                  />
                  <span className="text-xs font-bold leading-tight text-slate-900">
                    {label}
                  </span>
                  <span className="mt-1 text-xs leading-tight text-slate-700">
                    {description}
                  </span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </label>
              )
            },
          )}
        </div>
      </fieldset>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-x-6">
        <div className="min-w-0">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">
              Preferências Alimentares
            </legend>
            <p className="mt-1 text-[11px] text-slate-600">
              Escolha uma dieta e combine com restrições, se aplicável.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
              {foodPreferenceOptions
                .filter(
                  ({ requiresAllergy }) =>
                    !requiresAllergy || hasFoodAllergies,
                )
                .map(({ value, label }) => {
                  const isDisabled =
                    value === 'sem-restricoes'
                      ? hasFoodAllergies ||
                        hasDiabetes ||
                        hasOtherDietaryPreference
                      : hasNoDietaryRestrictions ||
                        (value === 'vegetariana' && hasVeganPreference) ||
                        (value === 'vegana' && hasVegetarianPreference)

                  return (
                    <label
                      className={`inline-flex min-w-0 items-center gap-2 text-sm ${
                        isDisabled
                          ? 'cursor-not-allowed text-slate-400'
                          : 'cursor-pointer text-slate-700'
                      }`}
                      key={value}
                    >
                      <input
                        checked={answers.foodPreference.includes(value)}
                        className="h-4 w-4 shrink-0 accent-teal-700 disabled:cursor-not-allowed"
                        disabled={isDisabled}
                        name="foodPreference"
                        onChange={(event) =>
                          onUpdateFoodPreference(
                            value,
                            event.currentTarget.checked,
                          )
                        }
                        type="checkbox"
                      />
                      {label}
                    </label>
                  )
                })}
            </div>
            {(hasFoodAllergies || hasDiabetes) && (
              <p className="mt-2 text-[11px] leading-relaxed text-amber-800">
                As condições de saúde indicadas serão consideradas; por isso,
                “Sem restrições” não está disponível.
              </p>
            )}
          </fieldset>
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-[11px] leading-relaxed text-slate-700">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
              aria-hidden="true"
            />
            Estas preferências ajudam a personalizar ainda mais o seu plano.
          </p>
        </div>

        <div className="min-w-0">
          <label className="block text-sm font-semibold text-slate-800">
            <span className="flex items-center justify-between gap-2">
              <span>Deixe a sua opinião (opcional)</span>
              <span
                className="shrink-0 text-xs font-normal text-slate-500"
                id="goal-details-counter"
              >
                {answers.goalDetails.length}/250 caracteres
              </span>
            </span>
            <textarea
              aria-describedby="goal-details-counter"
              className="mt-2 block h-[120px] w-full resize-none overflow-y-auto rounded-lg border border-slate-300 bg-white/90 px-3 py-2 text-sm font-normal text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
              maxLength={250}
              name="goalDetails"
              onChange={(event) =>
                onUpdateAnswer('goalDetails', event.currentTarget.value)
              }
              placeholder="Como gostaria de alcançar o seu objetivo?"
              value={answers.goalDetails}
            />
          </label>
        </div>
        <button
          className="inline-flex h-11 shrink-0 self-end items-center justify-center gap-2 rounded-full bg-teal-700 px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:bg-slate-300"
          disabled={!canContinue}
          type="submit"
        >
          Pedir Avaliação
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default GoalPreferencesForm
