/**
 * @fileoverview Constantes visuais e rótulos usados na geração do PDF.
 */

export const PLAN_PDF_PAGE_WIDTH = 210
export const PLAN_PDF_PAGE_HEIGHT = 297
export const PLAN_PDF_MARGIN = 14
export const PLAN_PDF_CONTENT_WIDTH =
  PLAN_PDF_PAGE_WIDTH - PLAN_PDF_MARGIN * 2

export const PLAN_PDF_PRIMARY = [15, 118, 110] as const
export const PLAN_PDF_DARK = [15, 23, 42] as const
export const PLAN_PDF_MUTED = [71, 85, 105] as const
export const PLAN_PDF_LIGHT = [240, 253, 250] as const
export const PLAN_PDF_BORDER = [203, 213, 225] as const

export const PLAN_PDF_SEX_LABELS: Record<string, string> = {
  feminino: 'Feminino',
  masculino: 'Masculino',
  'nao-informado': 'Prefere não informar',
}

export const PLAN_PDF_FREQUENCY_LABELS: Record<string, string> = {
  '0': 'Nenhuma atividade',
  '1-2': '1 a 2 vezes por semana',
  '3-4': '3 a 4 vezes por semana',
  '5-6': '5 a 6 vezes por semana',
  diaria: 'Todos os dias',
}

export const PLAN_PDF_GYM_FREQUENCY_LABELS: Record<string, string> = {
  nunca: 'Nunca',
  '1-2': '1 a 2 vezes por semana',
  '3-4': '3 a 4 vezes por semana',
  '5+': '5 ou mais vezes por semana',
}

export const PLAN_PDF_TRAINING_TYPE_LABELS: Record<string, string> = {
  musculacao: 'Musculação',
  cardio: 'Cardio',
  funcional: 'Treino funcional',
  yoga: 'Yoga',
  esteira: 'Esteira',
  caminhada: 'Caminhada',
  fitness: 'Fitness',
  outro: 'Outro',
}

export const PLAN_PDF_FOOD_PREFERENCE_LABELS: Record<string, string> = {
  'sem-restricoes': 'Sem restrições',
  vegetariana: 'Vegetariana',
  vegana: 'Vegana',
  'sem-gluten': 'Sem glúten',
  'sem-lactose': 'Sem lactose',
  outra: 'Outra',
}
