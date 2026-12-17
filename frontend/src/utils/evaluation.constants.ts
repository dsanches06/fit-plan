/**
 * @fileoverview Constantes visuais e dados do questionário.
 * Mantém opções, estado inicial e tempos em um único módulo utilitário.
 */

import {
  Dumbbell,
  Flame,
  Heart,
  Target,
  UserRound,
} from 'lucide-react'
import type { Answers, EvaluationType } from '../types/evaluation'

// Passos apresentados na barra de progresso.
export const steps = [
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

// Estado inicial de todas as respostas do formulário.
export const initialAnswers: Answers = {
  age: '',
  sex: '',
  height: '',
  weight: '',
  practicesSport: '',
  weeklyFrequency: '',
  gymFrequency: '',
  trainingType: [],
  healthConditions: [],
  usesSupplements: '',
  goal: '',
  goalDetails: '',
  foodPreference: [],
}

export const activityTypeOptions = [
  { value: 'musculacao', label: 'Musculação', requiresGym: true },
  { value: 'cardio', label: 'Cardio', requiresGym: false },
  { value: 'funcional', label: 'Treino funcional', requiresGym: false },
  { value: 'yoga', label: 'Yoga', requiresGym: false },
  { value: 'esteira', label: 'Esteira', requiresGym: true },
  { value: 'caminhada', label: 'Caminhada', requiresGym: false },
  { value: 'fitness', label: 'Fitness', requiresGym: false },
  { value: 'outro', label: 'Outro', requiresGym: false },
] as const

export function isGymRequiredActivityType(value: string): boolean {
  return activityTypeOptions.some(
    (option) => option.value === value && option.requiresGym,
  )
}

// Classe comum usada pelos campos do questionário.
export const fieldClassName =
  'mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white/90 px-3 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15'

export function isNumberWithinRange(
  value: string,
  min: number,
  max: number,
): boolean {
  if (!value.trim()) return false

  const number = Number(value)
  return Number.isInteger(number) && number >= min && number <= max
}

export function getFieldValidationClassName(
  isValid: boolean | null,
): string {
  if (isValid === null) return fieldClassName

  const validationClassName = isValid
    ? 'border-emerald-500 bg-emerald-50 focus:border-emerald-600 focus:ring-emerald-500/20'
    : 'border-red-500 bg-red-50 focus:border-red-600 focus:ring-red-500/20'

  return `${fieldClassName} ${validationClassName}`
}

export const goalOptions = [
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

// Tipos de avaliação disponíveis ao fim do questionário.
export const evaluationOptions: {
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

// Preferências alimentares apresentadas ao utilizador.
export const foodPreferenceOptions = [
  { value: 'sem-restricoes', label: 'Sem restrições' },
  { value: 'vegetariana', label: 'Vegetariana' },
  { value: 'vegana', label: 'Vegana' },
  { value: 'sem-gluten', label: 'Sem glúten', requiresAllergy: true },
  { value: 'sem-lactose', label: 'Sem lactose', requiresAllergy: true },
  { value: 'outra', label: 'Outra' },
]

// Tempo até informar que a avaliação pode estar a usar modelos alternativos.
export const LONG_EVALUATION_NOTICE_DELAY_MS = 15000
