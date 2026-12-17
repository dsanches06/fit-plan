/**
 * @fileoverview Estrutura visual do questionário em três etapas.
 * Renderiza versões mobile e desktop com os mesmos componentes de formulário.
 */

import type { FormEventHandler } from 'react'
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react'
import { Link } from 'react-router'
import athleteImage from '../../assets/atletico.png'
import runnerImage from '../../assets/corredora.png'
import targetImage from '../../assets/dardo_azul_cinzento.png'
import targetTealImage from '../../assets/dardo_azul_petroleo.png'
import PhysicalActivityForm from './PhysicalActivityForm'
import BodyDataForm from './BodyDataForm'
import GoalPreferencesForm from './GoalPreferencesForm'
import { steps } from '../../utils'
import type { AnswerChangeHandler, Answers } from '../../types'

type QuestionnaireFormProps = {
  step: number
  answers: Answers
  canContinue: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
  onBack: () => void
  onUpdateAnswer: AnswerChangeHandler
  onUpdateGymFrequency: (value: string) => void
  onUpdateHealthCondition: (condition: string, checked: boolean) => void
  onUpdateTrainingTypes: (types: string[]) => void
  onUpdateFoodPreference: (preference: string, checked: boolean) => void
}

function QuestionnaireForm({
  step,
  answers,
  canContinue,
  onSubmit,
  onBack,
  onUpdateAnswer,
  onUpdateGymFrequency,
  onUpdateHealthCondition,
  onUpdateTrainingTypes,
  onUpdateFoodPreference,
}: QuestionnaireFormProps) {
  // Renderiza o passo atual em layouts mobile e desktop.
  const currentStep = steps[step]
  const questionnaireImage = step === 1 ? runnerImage : athleteImage
  const mobileQuestionnaireImage =
    step === 0 ? athleteImage : step === 1 ? runnerImage : targetImage
  const questionnaireImageClassName =
    step === 1
      ? 'pointer-events-none absolute right-8 top-0 z-0 hidden h-[82%] w-[22%] object-contain object-top opacity-20 lg:block'
      : 'pointer-events-none absolute right-8 top-1/2 z-0 hidden h-[90%] w-[70%] -translate-y-1/2 object-contain object-right opacity-25 lg:block'

  return (
    <>
      {/* Layout mobile */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 shadow-lg lg:hidden">
        <ol
          aria-label="Etapas do questionário"
          className="flex w-full border-b border-slate-200/80 bg-white/45 px-3 py-4"
        >
          {steps.map(({ label }, index) => {
            const isCurrent = index === step
            const isCompleted = index < step

            return (
              <li
                className="relative flex flex-1 flex-col items-center"
                key={label}
              >
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-[18px] z-0 h-px w-full ${
                      isCompleted ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  />
                )}
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold ${
                    isCurrent
                      ? 'border-teal-800 bg-teal-800 text-white'
                      : isCompleted
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-400 bg-white text-slate-700'
                  }`}
                >
                  {isCompleted ? (
                    <Check aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={`mt-2 text-center text-[11px] font-medium ${
                    isCurrent ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {label}
                </span>
              </li>
            )
          })}
        </ol>

        <form
          className="relative flex min-w-0 flex-1 flex-col px-4 py-5"
          onSubmit={onSubmit}
        >
          <img
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-0 h-full w-[85%] object-contain object-right opacity-20 sm:w-[60%]"
            src={mobileQuestionnaireImage}
          />
          <div className="relative z-10 flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                <currentStep.Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {currentStep.title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {currentStep.description}
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-5">
              {step === 0 && (
                <BodyDataForm
                  answers={answers}
                  onUpdateAnswer={onUpdateAnswer}
                />
              )}
              {step === 1 && (
                <PhysicalActivityForm
                  answers={answers}
                  onUpdateAnswer={onUpdateAnswer}
                  onUpdateGymFrequency={onUpdateGymFrequency}
                  onUpdateHealthCondition={onUpdateHealthCondition}
                  onUpdateTrainingTypes={onUpdateTrainingTypes}
                />
              )}
              {step === 2 && (
                <GoalPreferencesForm
                  answers={answers}
                  canContinue={canContinue}
                  onBack={onBack}
                  onUpdateAnswer={onUpdateAnswer}
                  onUpdateFoodPreference={onUpdateFoodPreference}
                />
              )}
            </div>

            {step !== 2 && (
              <>
                <p className="relative z-10 mt-5 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-[11px] leading-relaxed text-slate-700">
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                  />
                  {step === 0
                    ? 'Estes dados serão usados para calcular o seu IMC e personalizar o seu plano.'
                    : 'Estas informações ajudam a criar um plano seguro e eficaz.'}
                </p>

                <div className="relative z-10 mt-auto grid grid-cols-2 gap-3 pt-5">
                  {step === 0 ? (
                    <Link
                      className="inline-flex h-11 items-center justify-center rounded-full border border-teal-700 bg-white px-4 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50"
                      to="/"
                    >
                      Cancelar
                    </Link>
                  ) : (
                    <button
                      className="inline-flex h-11 items-center justify-center rounded-full border border-teal-700 bg-white px-4 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50"
                      onClick={onBack}
                      type="button"
                    >
                      {step === 1 ? 'Anterior' : 'Voltar'}
                    </button>
                  )}
                  <button
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal-700 px-4 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
                    disabled={!canContinue}
                    type="submit"
                  >
                    Seguinte
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </section>

      {/* Layout desktop */}
      <section
        className={`relative hidden ${
          step === 2 ? 'min-h-[62vh]' : 'min-h-[68vh]'
        } flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 shadow-lg lg:inline-flex`}
      >
        <ol
          className="flex w-full border-b border-slate-200/80 bg-white/45 px-8 py-6 sm:px-12"
          aria-label="Etapas do questionário"
        >
          {steps.map(({ label }, index) => {
            const isCurrent = index === step
            const isCompleted = index < step

            return (
              <li
                className="relative flex flex-1 flex-col items-center"
                key={label}
              >
                {index < steps.length - 1 && (
                  <span
                    className={`absolute left-1/2 top-[18px] z-0 h-px w-full ${
                      isCompleted ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                    isCurrent
                      ? 'border-teal-800 bg-teal-800 text-white'
                      : isCompleted
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-400 bg-white text-slate-700'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={`mt-2 text-center text-xs font-medium ${
                    isCurrent ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {label}
                </span>
              </li>
            )
          })}
        </ol>

        <div className="px-8 pt-4 sm:px-12">
          {step === 0 ? (
            <Link
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-teal-800"
              to="/"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white transition-colors hover:bg-emerald-800">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              Voltar
            </Link>
          ) : (
            <button
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-teal-800"
              onClick={onBack}
              type="button"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white transition-colors hover:bg-emerald-800">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              Voltar
            </button>
          )}
        </div>

        <div className="relative flex flex-1 items-stretch px-8 py-6 sm:px-12">
          {step < 2 ? (
            <img
              src={questionnaireImage}
              alt=""
              aria-hidden="true"
              className={questionnaireImageClassName}
            />
          ) : (
            <img
              src={targetImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-1 z-0 hidden h-56 w-56 object-contain opacity-70 lg:block"
            />
          )}

          <form
            className="relative z-10 flex w-full flex-col"
            onSubmit={onSubmit}
          >
            <div className={step === 2 ? 'w-full' : 'max-w-[760px]'}>
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                  {step === 2 ? (
                    <img
                      src={targetTealImage}
                      alt=""
                      aria-hidden="true"
                      className="h-12 w-12 object-contain"
                    />
                  ) : (
                    <currentStep.Icon className="h-7 w-7" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {currentStep.title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    {currentStep.description}
                  </p>
                </div>
              </div>

              {step === 0 && (
                <BodyDataForm
                  answers={answers}
                  onUpdateAnswer={onUpdateAnswer}
                />
              )}
              {step === 1 && (
                <PhysicalActivityForm
                  answers={answers}
                  onUpdateAnswer={onUpdateAnswer}
                  onUpdateGymFrequency={onUpdateGymFrequency}
                  onUpdateHealthCondition={onUpdateHealthCondition}
                  onUpdateTrainingTypes={onUpdateTrainingTypes}
                />
              )}
              {step === 2 && (
                <GoalPreferencesForm
                  answers={answers}
                  canContinue={canContinue}
                  onBack={onBack}
                  onUpdateAnswer={onUpdateAnswer}
                  onUpdateFoodPreference={onUpdateFoodPreference}
                />
              )}
            </div>

            {step !== 2 && (
              <div className="mt-auto flex w-full flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex w-full items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-xs leading-relaxed text-slate-700 sm:max-w-[500px] sm:flex-1">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                    aria-hidden="true"
                  />
                  {step === 0
                    ? 'Estes dados serão usados para calcular o seu IMC e personalizar o seu plano.'
                    : 'Estas informações ajudam a criar um plano seguro e eficaz.'}
                </p>
                <button
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-end rounded-full bg-teal-700 px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:bg-slate-300 sm:-translate-y-0.5"
                  disabled={!canContinue}
                  type="submit"
                >
                  Seguinte
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  )
}

export default QuestionnaireForm
