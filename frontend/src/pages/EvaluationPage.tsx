/**
 * @fileoverview Página do questionário e fluxo de criação da avaliação.
 * Envia os dados ao backend e apresenta o resultado ou o estado de erro.
 */

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import {
  EvaluationPreparationScreen,
  EvaluationResultsScreen,
  EvaluationTypeModal,
  QuestionnaireForm,
} from '../components/evaluation'
import { createEvaluation } from '../services'
import {
  ERROR_REDIRECT_DELAY_MS,
  initialAnswers,
  PREVIEW_FAILURE_DELAY_MS,
} from '../utils'
import type {
  AnswerChangeHandler,
  Answers,
  EvaluationResult,
  EvaluationType,
} from '../types'

function EvaluationPage() {
  // Gere os passos, respostas, estado da API e resultado final.
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [hasEvaluationError, setHasEvaluationError] = useState(false)
  const [redirectSeconds, setRedirectSeconds] = useState(
    ERROR_REDIRECT_DELAY_MS / 1000,
  )
  const [evaluationResult, setEvaluationResult] =
    useState<EvaluationResult | null>(null)
  const [evaluationType, setEvaluationType] =
    useState<EvaluationType>('ambas')
  const age = Number(answers.age)
  const height = Number(answers.height)
  const weight = Number(answers.weight)
  const isSenior = age > 65
  const doesNotPracticeSport = answers.practicesSport === 'nao'
  const canContinue =
    step === 0
      ? Boolean(
          answers.age &&
            answers.sex &&
            answers.height &&
            answers.weight &&
            age >= 18 &&
            age <= 80 &&
            Number.isInteger(age) &&
            height >= 130 &&
            height <= 230 &&
            Number.isInteger(height) &&
            weight >= 35 &&
            weight <= 300 &&
            Number.isInteger(weight),
        )
      : step === 1
        ? Boolean(answers.gymFrequency) &&
          (doesNotPracticeSport ||
            (answers.practicesSport === 'sim' &&
              Boolean(answers.weeklyFrequency)))
        : Boolean(answers.goal && answers.foodPreference.length)

  useEffect(() => {
    if (!isPreparing || hasEvaluationError || evaluationResult) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setRedirectSeconds(ERROR_REDIRECT_DELAY_MS / 1000)
      setHasEvaluationError(true)
    }, PREVIEW_FAILURE_DELAY_MS)

    return () => window.clearTimeout(timeoutId)
  }, [evaluationResult, hasEvaluationError, isPreparing])

  useEffect(() => {
    if (!hasEvaluationError) {
      return
    }

    const intervalId = window.setInterval(() => {
      setRedirectSeconds((currentSeconds) =>
        currentSeconds > 1 ? currentSeconds - 1 : 0,
      )
    }, 1000)

    const timeoutId = window.setTimeout(() => navigate('/'), ERROR_REDIRECT_DELAY_MS)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(timeoutId)
    }
  }, [hasEvaluationError, navigate])

  // Atualiza um campo simples e limpa a frequência quando necessário.
  const updateAnswer: AnswerChangeHandler = (field, value) => {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [field]: value,
      ...(field === 'practicesSport' && value === 'nao'
        ? { weeklyFrequency: '' }
        : {}),
    }))
  }

  function updateGymFrequency(value: string) {
    // Atualiza a frequência de ginásio separadamente.
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      gymFrequency: value,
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
    setIsEvaluationModalOpen(false)
    setEvaluationResult(null)
    setHasEvaluationError(false)
    setIsPreparing(true)

    try {
      // O backend valida, calcula métricas e executa o pipeline Groq + Gemini.
      const result = await createEvaluation({
        answers,
        evaluationType,
      })
      setEvaluationResult(result)
    } catch {
      setHasEvaluationError(true)
    }
  }

  function handleNewEvaluation() {
    setStep(0)
    setAnswers(initialAnswers)
    setIsEvaluationModalOpen(false)
    setIsPreparing(false)
    setHasEvaluationError(false)
    setRedirectSeconds(ERROR_REDIRECT_DELAY_MS / 1000)
    setEvaluationResult(null)
    setEvaluationType('ambas')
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
        redirectSeconds={redirectSeconds}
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
