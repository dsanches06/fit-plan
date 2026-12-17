/**
 * @fileoverview Página do questionário e fluxo de criação da avaliação.
 * Envia os dados ao backend e apresenta o resultado ou o estado de erro.
 */

import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  EvaluationPreparationScreen,
  EvaluationResultsScreen,
  EvaluationTypeModal,
  QuestionnaireForm,
} from '../components/evaluation'
import { createEvaluation } from '../services'
import {
  isGymRequiredActivityType,
  initialAnswers,
  isNumberWithinRange,
  LONG_EVALUATION_NOTICE_DELAY_MS,
} from '../utils'
import type {
  AnswerChangeHandler,
  Answers,
  EvaluationResult,
  EvaluationType,
} from '../types'

function EvaluationPage() {
  // Gere os passos, respostas, estado da API e resultado final.
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [isTakingLong, setIsTakingLong] = useState(false)
  const [hasEvaluationError, setHasEvaluationError] = useState(false)
  const [evaluationErrorMessage, setEvaluationErrorMessage] = useState('')
  const [evaluationResult, setEvaluationResult] =
    useState<EvaluationResult | null>(null)
  const [evaluationType, setEvaluationType] =
    useState<EvaluationType>('ambas')
  const evaluationRequestId = useRef(0)
  const age = Number(answers.age)
  const isSenior = age > 65
  const doesNotPracticeOutsideGym = answers.practicesSport === 'nao'
  const canContinue =
    step === 0
      ? Boolean(
          answers.age &&
            answers.sex &&
            answers.height &&
            answers.weight &&
            isNumberWithinRange(answers.age, 18, 80) &&
            isNumberWithinRange(answers.height, 130, 230) &&
            isNumberWithinRange(answers.weight, 35, 300),
        )
      : step === 1
        ? Boolean(answers.gymFrequency) &&
          (doesNotPracticeOutsideGym ||
            (answers.practicesSport === 'sim' &&
              Boolean(answers.weeklyFrequency)))
        : Boolean(answers.goal && answers.foodPreference.length)

  useEffect(() => {
    if (
      !isPreparing ||
      isTakingLong ||
      hasEvaluationError ||
      evaluationResult
    ) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setIsTakingLong(true)
    }, LONG_EVALUATION_NOTICE_DELAY_MS)

    return () => window.clearTimeout(timeoutId)
  }, [evaluationResult, hasEvaluationError, isPreparing, isTakingLong])

  // Atualiza um campo simples e limpa respostas incompatíveis.
  const updateAnswer: AnswerChangeHandler = (field, value) => {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [field]: value,
      ...(field === 'practicesSport' && value === 'nao'
        ? {
            weeklyFrequency: '',
            trainingType: currentAnswers.trainingType.filter(
              (trainingType) =>
                isGymRequiredActivityType(trainingType) ||
                (trainingType === 'outro' &&
                  currentAnswers.gymFrequency !== '' &&
                  currentAnswers.gymFrequency !== 'nunca'),
            ),
          }
        : {}),
    }))
  }

  function updateTrainingTypes(types: string[]) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      trainingType: types,
    }))
  }

  function updateGymFrequency(value: string) {
    // Atualiza a frequência de ginásio separadamente.
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      gymFrequency: value,
      trainingType: currentAnswers.trainingType.filter((trainingType) => {
        if (isGymRequiredActivityType(trainingType)) {
          return Boolean(value) && value !== 'nunca'
        }
        if (trainingType === 'caminhada') {
          return currentAnswers.practicesSport === 'sim'
        }
        if (trainingType === 'outro') {
          return (
            currentAnswers.practicesSport === 'sim' ||
            (Boolean(value) && value !== 'nunca')
          )
        }
        return true
      }),
    }))
  }

  function updateHealthCondition(condition: string, checked: boolean) {
    // Atualiza condições e remove preferências incompatíveis.
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      healthConditions: checked
        ? [...currentAnswers.healthConditions, condition]
        : currentAnswers.healthConditions.filter(
            (currentCondition) => currentCondition !== condition,
          ),
      ...(condition === 'Alergias' || condition === 'Diabetes'
        ? {
            foodPreference: currentAnswers.foodPreference.filter(
              (preference) => {
                if (checked) {
                  return preference !== 'sem-restricoes'
                }

                return condition !== 'Alergias' ||
                  (preference !== 'sem-gluten' &&
                    preference !== 'sem-lactose')
              },
            ),
          }
        : {}),
    }))
  }

  function updateFoodPreference(preference: string, checked: boolean) {
    // Aplica regras de exclusividade às preferências alimentares.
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
    // Avança os passos ou abre a seleção do tipo de avaliação.
    event.preventDefault()

    if (step < 2) {
      setStep((currentStep) => currentStep + 1)
      return
    }

    setIsEvaluationModalOpen(true)
  }

  async function handleProceed() {
    // Envia o questionário e aguarda o resultado completo da API.
    const requestId = evaluationRequestId.current + 1
    evaluationRequestId.current = requestId
    setIsEvaluationModalOpen(false)
    setEvaluationResult(null)
    setIsTakingLong(false)
    setHasEvaluationError(false)
    setEvaluationErrorMessage('')
    setIsPreparing(true)

    try {
      // O backend valida, calcula métricas e executa o pipeline Groq + Gemini.
      const result = await createEvaluation({
        answers,
        evaluationType,
      })

      if (requestId !== evaluationRequestId.current) {
        return
      }

      setEvaluationResult(result)
    } catch (error) {
      if (requestId !== evaluationRequestId.current) {
        return
      }

      setEvaluationErrorMessage(
        error instanceof Error
          ? error.message
          : 'Ocorreu um erro inesperado ao gerar a avaliação.',
      )
      setHasEvaluationError(true)
    }
  }

  function handleNewEvaluation() {
    evaluationRequestId.current += 1
    setStep(0)
    setAnswers(initialAnswers)
    setIsEvaluationModalOpen(false)
    setIsPreparing(false)
    setIsTakingLong(false)
    setHasEvaluationError(false)
    setEvaluationErrorMessage('')
    setEvaluationResult(null)
    setEvaluationType('ambas')
  }

  function handleEditAnswers() {
    evaluationRequestId.current += 1
    setIsPreparing(false)
    setIsTakingLong(false)
    setHasEvaluationError(false)
    setEvaluationErrorMessage('')
    setIsEvaluationModalOpen(false)
  }

  if (evaluationResult) {
    return (
      <EvaluationResultsScreen
        answers={answers}
        evaluationType={evaluationType}
        onNewEvaluation={handleNewEvaluation}
        result={evaluationResult}
      />
    )
  }

  if (isPreparing) {
    return (
      <EvaluationPreparationScreen
        hasError={hasEvaluationError}
        errorMessage={evaluationErrorMessage}
        isTakingLong={isTakingLong}
        onEditAnswers={handleEditAnswers}
        onRetry={handleProceed}
      />
    )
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
        onUpdateTrainingTypes={updateTrainingTypes}
      />
      {isEvaluationModalOpen && (
        <EvaluationTypeModal
          evaluationType={evaluationType}
          isSenior={isSenior}
          onCancel={() => setIsEvaluationModalOpen(false)}
          onChange={setEvaluationType}
          onProceed={handleProceed}
        />
      )}
    </>
  )
}

export default EvaluationPage
