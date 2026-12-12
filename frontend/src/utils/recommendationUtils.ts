/**
 * @fileoverview Associação entre palavras-chave e ícones de recomendações.
 * Escolhe o primeiro ícone correspondente ao conteúdo recebido pela IA.
 */

import {
  Activity,
  Apple,
  BedDouble,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Footprints,
  HeartPulse,
  Lightbulb,
  Pill,
  Scale,
  Stethoscope,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

type RecommendationIconRule = {
  keywords: string[]
  Icon: LucideIcon
}

type WorkoutHighlightIconRule = {
  keywords: string[]
  Icon: LucideIcon
}

const recommendationIconRules: RecommendationIconRule[] = [
  {
    keywords: ['médico', 'medico', 'nutricionista', 'consulta', 'profissional'],
    Icon: Stethoscope,
  },
  {
    keywords: ['glicemia', 'diabetes', 'insulina', 'açúcar', 'acucar'],
    Icon: HeartPulse,
  },
  {
    keywords: ['água', 'agua', 'hidrata', 'desidrata'],
    Icon: Droplets,
  },
  {
    keywords: ['suplemento', 'medicação', 'medicacao', 'remédio', 'remedio', 'vitamina'],
    Icon: Pill,
  },
  {
    keywords: ['descanso', 'sono', 'dormir', 'repouso'],
    Icon: BedDouble,
  },
  {
    keywords: [
      'exercício',
      'exercicio',
      'atividade física',
      'atividade fisica',
      'treino',
      'caminhada',
      'bicicleta',
      'cardio',
    ],
    Icon: Activity,
  },
  {
    keywords: [
      'alimentação',
      'alimentacao',
      'alimento',
      'dieta',
      'refeição',
      'refeicao',
      'proteína',
      'proteina',
      'fruta',
      'vegetal',
      'carboidrato',
      'caloria',
      'nutri',
    ],
    Icon: Apple,
  },
  {
    keywords: ['peso', 'imc', 'balança', 'balanca'],
    Icon: Scale,
  },
]

const workoutHighlightIconRules: WorkoutHighlightIconRule[] = [
  {
    keywords: ['força', 'muscular', 'treino', 'exercício', 'exercicio', 'série', 'serie'],
    Icon: Dumbbell,
  },
  {
    keywords: ['descanso', 'recuperação', 'recuperacao', 'repouso', 'sono'],
    Icon: BedDouble,
  },
  {
    keywords: ['caminhada', 'cardio', 'bicicleta', 'atividade', 'equilíbrio', 'equilibrio', 'saúde', 'saude'],
    Icon: Footprints,
  },
  {
    keywords: ['mobilidade', 'alongamento', 'flexibilidade', 'yoga'],
    Icon: Sparkles,
  },
  {
    keywords: ['movimento', 'composto', 'ritmo'],
    Icon: Activity,
  },
]

// Normaliza acentos e maiúsculas antes de procurar palavras-chave.
function normalizeRecommendation(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// Devolve o ícone mais adequado à recomendação recebida.
export function getRecommendationIcon(recommendation: string): LucideIcon {
  const normalized = normalizeRecommendation(recommendation)
  const rule = recommendationIconRules.find(({ keywords }) =>
    keywords.some((keyword) =>
      normalized.includes(normalizeRecommendation(keyword)),
    ),
  )

  return rule?.Icon ?? Lightbulb
}

// Devolve o ícone adequado ao destaque do plano de treino.
export function getWorkoutHighlightIcon(highlight: string): LucideIcon {
  const normalized = normalizeRecommendation(highlight)
  const rule = workoutHighlightIconRules.find(({ keywords }) =>
    keywords.some((keyword) =>
      normalized.includes(normalizeRecommendation(keyword)),
    ),
  )

  return rule?.Icon ?? CheckCircle2
}
