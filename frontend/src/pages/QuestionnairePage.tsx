import { useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  Target,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router'
import athleteImage from '../assets/atletico.png'

const steps = [
  {
    label: 'Dados Corporais',
    title: 'Informações Corporais',
    description: 'Ajude-nos a conhecer o seu perfil.',
    Icon: UserRound,
  },
  {
    label: 'Atividade Física',
    title: 'Atividade Física',
    description: 'Conte-nos um pouco sobre a sua rotina de movimento.',
    Icon: Activity,
  },
  {
    label: 'Objetivos',
    title: 'Os seus Objetivos',
    description: 'Vamos perceber o que pretende alcançar.',
    Icon: Target,
  },
]

type Answers = {
  age: string
  sex: string
  height: string
  weight: string
  activityLevel: string
  activeDays: string
  activities: string
  limitations: string
  goal: string
  goalDetails: string
}

const initialAnswers: Answers = {
  age: '',
  sex: '',
  height: '',
  weight: '',
  activityLevel: '',
  activeDays: '',
  activities: '',
  limitations: '',
  goal: '',
  goalDetails: '',
}

const fieldClassName =
  'mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white/90 px-3 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15'

function QuestionnairePage() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [isComplete, setIsComplete] = useState(false)
  const currentStep = steps[step]
  const height = Number(answers.height)
  const weight = Number(answers.weight)
  const canContinue =
    step === 0
      ? Boolean(
          answers.age &&
            answers.sex &&
            answers.height &&
            answers.weight &&
            Number(answers.age) >= 1 &&
            Number(answers.age) <= 120 &&
            height >= 50 &&
            height <= 250 &&
            weight >= 20 &&
            weight <= 350,
        )
      : step === 1
        ? Boolean(
            answers.activityLevel &&
              answers.activeDays !== '' &&
              Number(answers.activeDays) >= 0 &&
              Number(answers.activeDays) <= 7,
          )
        : Boolean(answers.goal)

  function updateAnswer(field: keyof Answers, value: string) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [field]: value,
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (step < steps.length - 1) {
      setStep((currentStep) => currentStep + 1)
      return
    }

    setIsComplete(true)
  }

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 px-8 py-16 text-center shadow-sm lg:hidden">
        <h1 className="text-xl font-bold text-slate-900">
          Questionário disponível no desktop
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-slate-600">
          Estamos a preparar uma versão adaptada para telemóveis. Por enquanto,
          aceda ao questionário num ecrã maior.
        </p>
        <Link
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
          to="/"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </div>

      <section className="relative hidden min-h-[68vh] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 shadow-lg lg:inline-flex">
        <ol
          className="flex w-full border-b border-slate-200/80 bg-white/45 px-8 py-6 sm:px-12"
          aria-label="Etapas do questionário"
        >
          {steps.map(({ label }, index) => {
            const isCurrent = index === step
            const isCompleted = index < step

            return (
              <li className="flex flex-1 flex-col" key={label}>
                <div className="flex items-center">
                  <span
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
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
                  {index < steps.length - 1 && (
                    <span
                      className={`h-px flex-1 ${
                        isCompleted ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-medium ${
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
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar
            </Link>
          ) : (
            <button
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-teal-800"
              onClick={() => setStep((currentStep) => currentStep - 1)}
              type="button"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar
            </button>
          )}
        </div>

        <div className="relative flex flex-1 items-start px-8 py-6 sm:px-12">
          <img
            src={athleteImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-8 top-1/2 z-0 hidden h-[90%] w-[70%] -translate-y-1/2 object-contain object-right opacity-25 lg:block"
          />

          {isComplete ? (
            <div className="relative z-10 mx-auto w-full max-w-2xl rounded-2xl border border-emerald-200 bg-white/85 p-8 text-center shadow-sm">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-emerald-700"
                aria-hidden="true"
              />
              <h1 className="mt-4 text-2xl font-bold text-slate-900">
                Questionário concluído
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                As suas respostas foram reunidas nesta sessão. Por enquanto,
                não são guardadas nem enviadas para um serviço.
              </p>
              <Link
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                to="/"
              >
                Voltar ao início
              </Link>
            </div>
          ) : (
            <form
              className="relative z-10 w-full max-w-2xl"
              onSubmit={handleSubmit}
            >
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                  <currentStep.Icon className="h-7 w-7" aria-hidden="true" />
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
                <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-slate-800">
                    Idade *
                    <input
                      className={fieldClassName}
                      max="120"
                      min="1"
                      name="age"
                      onChange={(event) =>
                        updateAnswer('age', event.currentTarget.value)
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
                      onChange={(event) =>
                        updateAnswer('sex', event.currentTarget.value)
                      }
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
                        updateAnswer('height', event.currentTarget.value)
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
                        updateAnswer('weight', event.currentTarget.value)
                      }
                      placeholder="Ex.: 70"
                      required
                      type="number"
                      value={answers.weight}
                    />
                  </label>
                </div>
              )}

              {step === 1 && (
                <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-slate-800">
                    Nível de atividade *
                    <select
                      className={fieldClassName}
                      name="activityLevel"
                      onChange={(event) =>
                        updateAnswer('activityLevel', event.currentTarget.value)
                      }
                      required
                      value={answers.activityLevel}
                    >
                      <option value="">Selecione...</option>
                      <option value="baixo">Baixo</option>
                      <option value="leve">Leve</option>
                      <option value="moderado">Moderado</option>
                      <option value="intenso">Intenso</option>
                    </select>
                  </label>

                  <label className="block text-sm font-semibold text-slate-800">
                    Dias ativos por semana *
                    <input
                      className={fieldClassName}
                      max="7"
                      min="0"
                      name="activeDays"
                      onChange={(event) =>
                        updateAnswer('activeDays', event.currentTarget.value)
                      }
                      placeholder="Ex.: 3"
                      required
                      type="number"
                      value={answers.activeDays}
                    />
                  </label>

                  <label className="block text-sm font-semibold text-slate-800 sm:col-span-2">
                    Atividades que pratica
                    <input
                      className={fieldClassName}
                      name="activities"
                      onChange={(event) =>
                        updateAnswer('activities', event.currentTarget.value)
                      }
                      placeholder="Ex.: caminhada, corrida, musculação"
                      value={answers.activities}
                    />
                  </label>

                  <label className="block text-sm font-semibold text-slate-800 sm:col-span-2">
                    Limitações ou observações de saúde
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-lg border border-slate-300 bg-white/90 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                      name="limitations"
                      onChange={(event) =>
                        updateAnswer('limitations', event.currentTarget.value)
                      }
                      placeholder="Opcional"
                      value={answers.limitations}
                    />
                  </label>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5">
                  <label className="block text-sm font-semibold text-slate-800">
                    Objetivo principal *
                    <select
                      className={fieldClassName}
                      name="goal"
                      onChange={(event) =>
                        updateAnswer('goal', event.currentTarget.value)
                      }
                      required
                      value={answers.goal}
                    >
                      <option value="">Selecione...</option>
                      <option value="perder-peso">Perder peso</option>
                      <option value="ganhar-massa">Ganhar massa muscular</option>
                      <option value="condicionamento">
                        Melhorar o condicionamento físico
                      </option>
                      <option value="manter-saude">
                        Manter a saúde e o bem-estar
                      </option>
                    </select>
                  </label>

                  <label className="block text-sm font-semibold text-slate-800">
                    O que gostaria de alcançar?
                    <textarea
                      className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 bg-white/90 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                      name="goalDetails"
                      onChange={(event) =>
                        updateAnswer('goalDetails', event.currentTarget.value)
                      }
                      placeholder="Partilhe outros objetivos ou preferências (opcional)"
                      value={answers.goalDetails}
                    />
                  </label>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex max-w-md items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-xs leading-relaxed text-slate-700">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                    aria-hidden="true"
                  />
                  {step === 0
                    ? 'Estes dados serão usados para calcular o seu IMC e personalizar o seu plano.'
                    : 'As respostas são usadas para personalizar a sua avaliação.'}
                </p>
                <button
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-end rounded-full bg-teal-700 px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:bg-slate-300"
                  disabled={!canContinue}
                  type="submit"
                >
                  {step === steps.length - 1 ? 'Concluir' : 'Próximo'}
                  {step === steps.length - 1 ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  )
}

export default QuestionnairePage
