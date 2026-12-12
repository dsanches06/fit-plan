/**
 * @fileoverview Associação entre palavras-chave e ícones de recomendações.
 * Escolhe o primeiro ícone correspondente ao conteúdo recebido pela IA.
 */

import {
  Activity,
  Apple,
  BedDouble,
  Droplets,
  HeartPulse,
  Lightbulb,
  Pill,
  Scale,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'

type RecommendationIconRule = {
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
