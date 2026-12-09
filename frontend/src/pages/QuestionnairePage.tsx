import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Apple,
  Brain,
  Check,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Flame,
  Heart,
  Info,
  Lightbulb,
  Printer,
  Target,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import athleteImage from '../assets/atletico.png'
import runnerImage from '../assets/corredora.png'
import targetImage from '../assets/dardo_azul_cinzento.png'
import targetTealImage from '../assets/dardo_azul_petroleo.png'

const steps = [
  {
    label: 'Dados Corporais',
    title: 'Informações Corporais',
    description: 'Ajude-nos a conhecer o seu perfil.',
    Icon: UserRound,
  },
  {
    label: 'Atividade Física',
    title: 'Atividade Física e Saúde',
    description: 'Conte-nos sobre o seu estilo de vida.',
    Icon: Dumbbell,
  },
  {
    label: 'Objetivos',
    title: 'Objetivos e Preferências',
    description: 'Qual é o seu principal objetivo?',
    Icon: Target,
  },
]

type Answers = {
  age: string
  sex: string
  height: string
  weight: string
  practicesSport: string
  weeklyFrequency: string
  gymFrequency: string
  trainingType: string
  healthConditions: string[]
  usesSupplements: string
  goal: string
  goalDetails: string
  foodPreference: string[]
}

const initialAnswers: Answers = {
  age: '',
  sex: '',
  height: '',
  weight: '',
  practicesSport: '',
  weeklyFrequency: '',
  gymFrequency: '',
  trainingType: '',
  healthConditions: [],
  usesSupplements: '',
  goal: '',
  goalDetails: '',
  foodPreference: [],
}

const fieldClassName =
  'mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white/90 px-3 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15'

const goalOptions = [
  {
    value: 'emagrecer',
    label: 'Emagrecer',
    description: 'Perder peso de forma saudável',
    Icon: Flame,
    isFilled: true,
  },
  {
    value: 'ganhar-massa',
    label: 'Aumentar Massa Muscular',
    description: 'Ganhar força e massa',
    Icon: Dumbbell,
    isFilled: false,
  },
  {
    value: 'manter-peso',
    label: 'Manter o Peso',
    description: 'Equilibrar o peso atual',
    Icon: Heart,
    isFilled: true,
  },
]

type EvaluationType = 'corporal' | 'alimentar' | 'ambas'
type ResultSection = 'resumo' | 'treino' | 'alimentar' | 'recomendacoes'

type EvaluationResult = {
  workoutPlan: string[]
  mealPlan: string[]
  recommendations: string[]
}

const PREVIEW_FAILURE_DELAY_MS = 8000
const ERROR_REDIRECT_DELAY_MS = 5000

const evaluationOptions: {
  value: EvaluationType
  label: string
  description: string
}[] = [
  {
    value: 'corporal',
    label: 'Avaliação Corporal',
    description: 'Plano de treino',
  },
  {
    value: 'alimentar',
    label: 'Avaliação Alimentar',
    description: 'Plano de refeições',
  },
  {
    value: 'ambas',
    label: 'Ambas as Avaliações',
    description: 'Treino + Alimentação',
  },
]

const foodPreferenceOptions = [
  { value: 'sem-restricoes', label: 'Sem restrições' },
  { value: 'vegetariana', label: 'Vegetariana' },
  { value: 'vegana', label: 'Vegana' },
  { value: 'sem-gluten', label: 'Sem glúten', requiresAllergy: true },
  { value: 'sem-lactose', label: 'Sem lactose', requiresAllergy: true },
  { value: 'outra', label: 'Outra' },
]

type YesNoValue = '' | 'sim' | 'nao'

type YesNoSelectorProps = {
  label: string
  value: string
  onChange: (value: Exclude<YesNoValue, ''>) => void
  disabled?: boolean
}

function YesNoSelector({
  label,
  value,
  onChange,
  disabled = false,
}: YesNoSelectorProps) {
  const buttonClassName =
    'h-9 min-w-16 rounded-md border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400'

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>
      <div className="mt-2 flex gap-2" role="group" aria-label={label}>
        <button
          aria-pressed={value === 'sim'}
          className={`${buttonClassName} ${
            value === 'sim'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white/90 text-slate-800 hover:border-emerald-600'
          }`}
          onClick={() => onChange('sim')}
          disabled={disabled}
          type="button"
        >
          Sim
        </button>
        <button
          aria-pressed={value === 'nao'}
          className={`${buttonClassName} ${
            value === 'nao'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white/90 text-slate-800 hover:border-emerald-600'
          }`}
          onClick={() => onChange('nao')}
          disabled={disabled}
          type="button"
        >
          Não
        </button>
      </div>
    </fieldset>
  )
}

function QuestionnairePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [hasEvaluationError, setHasEvaluationError] = useState(false)
  const [evaluationResult, setEvaluationResult] =
    useState<EvaluationResult | null>(null)
  const [activeResultSection, setActiveResultSection] =
    useState<ResultSection>('resumo')
  const [evaluationType, setEvaluationType] =
    useState<EvaluationType>('ambas')
  const currentStep = steps[step]
  const height = Number(answers.height)
  const weight = Number(answers.weight)
  const doesNotAttendGym = answers.gymFrequency === 'nunca'
  const hasFoodAllergies = answers.healthConditions.includes('Alergias')
  const hasNoDietaryRestrictions =
    answers.foodPreference.includes('sem-restricoes')
  const hasVegetarianPreference =
    answers.foodPreference.includes('vegetariana')
  const hasVeganPreference = answers.foodPreference.includes('vegana')
  const hasOtherDietaryPreference = answers.foodPreference.some(
    (preference) => preference !== 'sem-restricoes',
  )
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
          ? doesNotAttendGym || Boolean(answers.weeklyFrequency)
        : Boolean(answers.goal)
  const questionnaireImage = step === 1 ? runnerImage : athleteImage
  const questionnaireImageClassName =
    step === 1
      ? 'pointer-events-none absolute right-8 top-0 z-0 hidden h-[82%] w-[22%] object-contain object-top opacity-20 lg:block'
      : 'pointer-events-none absolute right-8 top-1/2 z-0 hidden h-[90%] w-[70%] -translate-y-1/2 object-contain object-right opacity-25 lg:block'
  const resultSections = [
    { id: 'resumo' as const, label: 'Resumo', Icon: ClipboardList },
    ...(evaluationType !== 'alimentar'
      ? [{ id: 'treino' as const, label: 'Plano de Treino', Icon: Dumbbell }]
      : []),
    ...(evaluationType !== 'corporal'
      ? [{ id: 'alimentar' as const, label: 'Plano Alimentar', Icon: Apple }]
      : []),
    {
      id: 'recomendacoes' as const,
      label: 'Recomendações',
      Icon: Lightbulb,
    },
  ]

  useEffect(() => {
    if (!isPreparing || hasEvaluationError || evaluationResult) {
      return
    }

    const timeoutId = window.setTimeout(
      () => setHasEvaluationError(true),
      PREVIEW_FAILURE_DELAY_MS,
    )

    return () => window.clearTimeout(timeoutId)
  }, [evaluationResult, hasEvaluationError, isPreparing])

  useEffect(() => {
    if (!hasEvaluationError) {
      return
    }

    const timeoutId = window.setTimeout(
      () => navigate('/'),
      ERROR_REDIRECT_DELAY_MS,
    )

    return () => window.clearTimeout(timeoutId)
  }, [hasEvaluationError, navigate])
  function updateAnswer(field: keyof Answers, value: string) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [field]: value,
    }))
  }

  function updateGymFrequency(value: string) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      gymFrequency: value,
      ...(value === 'nunca'
        ? { weeklyFrequency: '', trainingType: '', usesSupplements: '' }
        : {}),
    }))
  }

  function updateHealthCondition(condition: string, checked: boolean) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      healthConditions: checked
        ? [...currentAnswers.healthConditions, condition]
        : currentAnswers.healthConditions.filter(
            (currentCondition) => currentCondition !== condition,
          ),
      ...(condition === 'Alergias'
        ? {
            foodPreference: currentAnswers.foodPreference.filter(
              (preference) => {
                if (checked) {
                  return preference !== 'sem-restricoes'
                }

                return (
                  preference !== 'sem-gluten' &&
                  preference !== 'sem-lactose'
                )
              },
            ),
          }
        : {}),
    }))
  }

  function updateFoodPreference(preference: string, checked: boolean) {
    const mutuallyExclusivePreferences =
      preference === 'sem-restricoes'
        ? [
            'vegetariana',
            'vegana',
            'sem-gluten',
            'sem-lactose',
            'outra',
          ]
        : preference === 'vegetariana'
          ? ['sem-restricoes', 'vegana']
          : preference === 'vegana'
            ? ['sem-restricoes', 'vegetariana']
            : ['sem-restricoes']

    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      foodPreference: checked
        ? [
            ...currentAnswers.foodPreference.filter(
              (currentPreference) =>
                currentPreference !== preference &&
                !mutuallyExclusivePreferences.includes(currentPreference),
            ),
            preference,
          ]
        : currentAnswers.foodPreference.filter(
            (currentPreference) => currentPreference !== preference,
          ),
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (step < steps.length - 1) {
      setStep((currentStep) => currentStep + 1)
      return
    }

    setIsEvaluationModalOpen(true)
  }

  function handleProceed() {
    setIsEvaluationModalOpen(false)
    setEvaluationResult(null)
    setActiveResultSection('resumo')
    setIsPreparing(true)
  }

  const preparationScreen = (
    <div className="relative flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-6 shadow-md sm:p-10">
      {hasEvaluationError && (
        <div
          className="absolute left-1/2 top-4 z-20 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-lg"
          role="alert"
        >
          <strong className="font-semibold">IA indisponível.</strong>{' '}
          A avaliação não foi concluída. Vai regressar à página inicial em 5
          segundos.
        </div>
      )}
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
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">
          Os nossos agentes de IA vão analisar as suas respostas e preparar o
          seu plano personalizado.
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">
          Pré-visualização do fluxo: a análise real será ativada quando a API
          estiver ligada.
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

  const bodyMassIndex = weight / (height / 100) ** 2
  const selectedGoal =
    goalOptions.find(({ value }) => value === answers.goal)?.label ?? '—'
  const selectedEvaluation =
    evaluationOptions.find(({ value }) => value === evaluationType)?.label ??
    '—'
  const activeSectionLabel =
    resultSections.find(({ id }) => id === activeResultSection)?.label ??
    'Resultado'
  const activeSectionItems =
    activeResultSection === 'treino'
      ? evaluationResult?.workoutPlan
      : activeResultSection === 'alimentar'
        ? evaluationResult?.mealPlan
        : evaluationResult?.recommendations

  const evaluationResultsScreen = evaluationResult && (
    <section className="flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
      <div className="flex min-h-0 flex-1">
        <aside className="w-44 shrink-0 border-r border-slate-200 bg-slate-50 p-3 sm:w-52 sm:p-4">
          <nav aria-label="Secções do resultado" className="space-y-1">
            {resultSections.map(({ id, label, Icon }) => {
              const isActive = activeResultSection === id

              return (
                <button
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-200'
                  }`}
                  key={id}
                  onClick={() => setActiveResultSection(id)}
                  type="button"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-7">
          {activeResultSection === 'resumo' ? (
            <div className="mx-auto max-w-5xl">
              <div
                className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900"
                role="status"
              >
                <CheckCircle2
                  className="h-6 w-6 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    A sua avaliação foi concluída!
                  </p>
                  <p className="text-sm text-emerald-800">
                    Consulte abaixo o resumo e as secções do seu plano.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  Resumo da sua Avaliação
                </h1>
                <button
                  className="inline-flex shrink-0 items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                  onClick={() => window.print()}
                  type="button"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Imprimir
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Os seus dados e o plano personalizado gerado para si.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">IMC</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {Number.isFinite(bodyMassIndex)
                      ? bodyMassIndex.toFixed(1)
                      : '—'}
                  </p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Objetivo
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {selectedGoal}
                  </p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Tipo de avaliação
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {selectedEvaluation}
                  </p>
                </article>
              </div>
            </div>
          ) : (
            <section className="mx-auto max-w-4xl">
              <h1 className="text-2xl font-bold text-slate-900">
                {activeSectionLabel}
              </h1>
              <ul className="mt-5 space-y-3">
                {activeSectionItems?.map((item, index) => (
                  <li
                    className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm"
                    key={`${activeResultSection}-${index}`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  )

  if (evaluationResultsScreen) {
    return evaluationResultsScreen
  }

  if (isPreparing) {
    return preparationScreen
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
              <li className="relative flex flex-1 flex-col items-center" key={label}>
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
              onSubmit={handleSubmit}
            >
              <div
                className={step === 2 ? 'w-full' : 'max-w-[760px]'}
              >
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
                      <currentStep.Icon
                        className="h-7 w-7"
                        aria-hidden="true"
                      />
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
                        <option value="nao-informado">
                          Prefiro não informar
                        </option>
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
                  <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    <YesNoSelector
                      label="Pratica desporto?"
                      onChange={(value) =>
                        updateAnswer('practicesSport', value)
                      }
                      value={answers.practicesSport}
                    />

                    <label className="block text-sm font-semibold text-slate-800">
                      Frequência semanal{doesNotAttendGym ? '' : ' *'}
                      <select
                        className={`${fieldClassName} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
                        disabled={doesNotAttendGym}
                        name="weeklyFrequency"
                        onChange={(event) =>
                          updateAnswer(
                            'weeklyFrequency',
                            event.currentTarget.value,
                          )
                        }
                        required={!doesNotAttendGym}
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
                      Frequência de ginásio
                      <select
                        className={fieldClassName}
                        name="gymFrequency"
                        onChange={(event) =>
                          updateGymFrequency(event.currentTarget.value)
                        }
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
                      Tipo de treino
                      <select
                        className={`${fieldClassName} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
                        disabled={doesNotAttendGym}
                        name="trainingType"
                        onChange={(event) =>
                          updateAnswer('trainingType', event.currentTarget.value)
                        }
                        value={answers.trainingType}
                      >
                        <option value="">Selecione...</option>
                        <option value="musculacao">Musculação</option>
                        <option value="cardio">Cardio</option>
                        <option value="funcional">Treino funcional</option>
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
                              checked={answers.healthConditions.includes(
                                condition,
                              )}
                              className="h-4 w-4 accent-teal-700"
                              onChange={(event) =>
                                updateHealthCondition(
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
                      label="Uso de suplementos?"
                      onChange={(value) =>
                        updateAnswer('usesSupplements', value)
                      }
                      disabled={doesNotAttendGym}
                      value={answers.usesSupplements}
                    />
                  </div>
                )}

                {step === 2 && (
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
                                    updateAnswer(
                                      'goal',
                                      event.currentTarget.value,
                                    )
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
                                ({ requiresAllergy }) => {
                                  return (
                                    !requiresAllergy || hasFoodAllergies
                                  )
                                },
                              )
                              .map(({ value, label }) => {
                                const isDisabled =
                                  value === 'sem-restricoes'
                                    ? hasFoodAllergies ||
                                      hasOtherDietaryPreference
                                    : hasNoDietaryRestrictions ||
                                      (value === 'vegetariana' &&
                                        hasVeganPreference) ||
                                      (value === 'vegana' &&
                                        hasVegetarianPreference)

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
                                      checked={answers.foodPreference.includes(
                                        value,
                                      )}
                                      className="h-4 w-4 shrink-0 accent-teal-700 disabled:cursor-not-allowed"
                                      disabled={isDisabled}
                                      name="foodPreference"
                                      onChange={(event) =>
                                        updateFoodPreference(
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
                        </fieldset>
                        <p className="mt-4 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-[11px] leading-relaxed text-slate-700">
                          <Info
                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                            aria-hidden="true"
                          />
                          Estas preferências ajudam a personalizar ainda mais o
                          seu plano.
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
                              updateAnswer(
                                'goalDetails',
                                event.currentTarget.value,
                              )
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
                )}
              </div>

              {step !== 2 && (
                <div className="mt-auto flex w-full flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex w-full items-start gap-2 rounded-lg border border-sky-200 bg-sky-100/80 px-3 py-2 text-xs leading-relaxed text-slate-700 sm:max-w-2xl sm:flex-1">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                      aria-hidden="true"
                    />
                    {step === 0
                      ? 'Estes dados serão usados para calcular o seu IMC e personalizar o seu plano.'
                      : 'Estas informações ajudam a criar um plano seguro e eficaz.'}
                  </p>
                  <button
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-end rounded-full bg-teal-700 px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:bg-slate-300"
                    disabled={!canContinue}
                    type="submit"
                  >
                    Próximo
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </form>
        </div>

        {isEvaluationModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          >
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
                Escolha o tipo de avaliação que pretende receber:
              </p>

              <fieldset className="mt-4 space-y-2">
                <legend className="sr-only">Tipo de avaliação</legend>
                {evaluationOptions.map(({ value, label, description }) => {
                  const isSelected = evaluationType === value

                  return (
                    <label
                      className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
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
                        onChange={() => setEvaluationType(value)}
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
                            <Dumbbell
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                            <Apple
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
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

              <div className="mt-5 flex">
                <button
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-teal-700 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
                  onClick={handleProceed}
                  type="button"
                >
                  Prosseguir
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  )
}

export default QuestionnairePage
