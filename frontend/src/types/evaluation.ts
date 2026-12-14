/**
 * @fileoverview Tipos partilhados pelo questionário e pelos resultados.
 */

export type Answers = {
  age: string
  sex: string
  height: string
  weight: string
  practicesSport: string
  weeklyFrequency: string
  gymFrequency: string
  trainingType: string[]
  healthConditions: string[]
  usesSupplements: string
  goal: string
  goalDetails: string
  foodPreference: string[]
}

export type EvaluationType = 'corporal' | 'alimentar' | 'ambas'

export type ResultSection = 'resumo' | 'treino' | 'alimentar' | 'recomendacoes'

export type EvaluationMetrics = {
  bmi: number
  bmiStatus: string
  bmr: number | null
  activityFactor: number
  maintenanceCalories: number | null
  targetCalories: number | null
  isSenior: boolean
}

export type EvaluationResult = {
  workoutPlan: string[]
  mealPlan: string[]
  recommendations: string[]
  metrics: EvaluationMetrics
}

export type AnswerChangeHandler = (
  field: Exclude<
    keyof Answers,
    'trainingType' | 'healthConditions' | 'foodPreference'
  >,
  value: string,
) => void
