import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import EvaluationResultsScreen from '../components/evaluation/EvaluationResultsScreen'
import EvaluationPreparationScreen from '../components/evaluation/EvaluationPreparationScreen'
import EvaluationTypeModal from '../components/evaluation/EvaluationTypeModal'
import QuestionnaireForm from '../components/evaluation/QuestionnaireForm'
import {
  ERROR_REDIRECT_DELAY_MS,
  initialAnswers,
  PREVIEW_FAILURE_DELAY_MS,
} from '../types/evaluation.constants'
import type {
  AnswerChangeHandler,
  Answers,
  EvaluationResult,
  EvaluationType,
} from '../types/evaluation'

function EvaluationPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [hasEvaluationError, setHasEvaluationError] = useState(false)
  const [evaluationResult, setEvaluationResult] =
    useState<EvaluationResult | null>(null)
  const [evaluationType, setEvaluationType] =
    useState<EvaluationType>('ambas')
  const height = Number(answers.height)
  const weight = Number(answers.weight)
  const doesNotAttendGym = answers.gymFrequency === 'nunca'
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

  const updateAnswer: AnswerChangeHandler = (field, value) => {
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

    if (step < 2) {
      setStep((currentStep) => currentStep + 1)
      return
    }

    setIsEvaluationModalOpen(true)
  }

  function handleProceed() {
    setIsEvaluationModalOpen(false)
    setEvaluationResult(null)
    setIsPreparing(true)
  }

  if (evaluationResult) {
    return (
      <EvaluationResultsScreen
        answers={answers}
        evaluationType={evaluationType}
        result={evaluationResult}
      />
    )
  }

  if (isPreparing) {
    return <EvaluationPreparationScreen hasError={hasEvaluationError} />
  }

  return (
    <>
      <QuestionnaireForm
        step={step}
        answers={answers}
        canContinue={canContinue}
        onSubmit={handleSubmit}
        onBack={() => setStep((currentStep) => currentStep - 1)}
        onUpdateAnswer={updateAnswer}
        onUpdateGymFrequency={updateGymFrequency}
        onUpdateHealthCondition={updateHealthCondition}
        onUpdateFoodPreference={updateFoodPreference}
      />
      {isEvaluationModalOpen && (
        <EvaluationTypeModal
          evaluationType={evaluationType}
          onChange={setEvaluationType}
          onProceed={handleProceed}
        />
      )}
    </>
  )
}

export default EvaluationPage
