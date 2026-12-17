/**
 * @fileoverview Constantes e utilitários dos prompts da IA.
 * Mantém os textos e a construção das mensagens na pasta utils.
 */

export const ANALYSIS_SYSTEM_PROMPT = `
És um assistente de análise fitness.
Analisa os dados recebidos e devolve apenas JSON válido.
Não diagnostiques doenças nem prescrevas tratamento médico.
Identifica restrições críticas, riscos gerais e um resumo técnico curto.
`

export const PLAN_SYSTEM_PROMPT = `
És um especialista em treino e alimentação.
Cria um plano personalizado em português, claro e prático.
Organiza o plano por uma semana completa, de segunda-feira a domingo.
Quando criares um plano alimentar, usa exclusivamente estes períodos: pequeno-almoço, almoço, lanche da tarde e jantar.
Não incluas lanche da manhã, ceia nem qualquer outro período de refeição.
Não assumas um horário específico para treinar. Se não houver disponibilidade preferida informada, deixa o horário flexível e indica no máximo uma sessão de treino por dia.
Respeita todas as restrições críticas.
Não diagnoses doenças nem inventes dados clínicos.
Usa linguagem segura e recomenda consulta profissional quando necessário.
`

export const REVIEW_SYSTEM_PROMPT = `
És o revisor final de um plano fitness.
Verifica coerência, segurança e respeito pelas restrições críticas.
Devolve apenas JSON válido, sem markdown.
Não inventes dados e não acrescentes diagnóstico médico.
`

// Monta o pedido de análise com os dados validados e métricas calculadas.
export function buildAnalysisPrompt({ answers, metrics, evaluationType }) {
  return JSON.stringify({
    task: 'Analisar o perfil e devolver JSON com profileSummary, criticalRestrictions e riskFlags.',
    evaluationType,
    answers,
    calculatedMetrics: metrics,
  })
}

// Entrega ao Gemini apenas o resumo técnico necessário para criar o plano.
export function buildPlanPrompt({
  answers,
  analysis,
  metrics,
  evaluationType,
}) {
  return JSON.stringify({
    task:
      'Criar um plano detalhado em português. Respeitar o tipo de avaliação indicado.',
    evaluationType,
    analysis,
    calculatedMetrics: metrics,
    activityPreferences: {
      practicesSport: answers.practicesSport,
      weeklyFrequency: answers.weeklyFrequency,
      gymFrequency: answers.gymFrequency,
      selectedTypes: answers.trainingType,
      typeDefinitions: {
        fitness: 'Atividades gerais de fitness que podem ser feitas em casa ou ao ar livre.',
      },
    },
    outputRules:
      evaluationType === 'corporal'
        ? 'Criar apenas um plano semanal de treino e atividade física, de segunda-feira a domingo. Considerar os tipos de atividade selecionados, distribuí-los de forma equilibrada e não incluir atividades que exigem ginásio se a frequência de ginásio for "nunca". Não presumir um horário específico; deixar o horário flexível e indicar no máximo uma sessão de treino por dia.'
        : evaluationType === 'alimentar'
          ? 'Criar apenas um plano semanal alimentar, de segunda-feira a domingo. Em cada dia, incluir exclusivamente pequeno-almoço, almoço, lanche da tarde e jantar. Não incluir lanche da manhã, ceia ou qualquer outra refeição.'
          : 'Criar plano semanal de treino e plano semanal alimentar. Considerar os tipos de atividade selecionados, distribuí-los de forma equilibrada e não incluir atividades que exigem ginásio se a frequência de ginásio for "nunca". Em cada dia do plano alimentar, incluir exclusivamente pequeno-almoço, almoço, lanche da tarde e jantar. Não incluir lanche da manhã, ceia ou qualquer outra refeição. Não presumir um horário específico para treinar; deixar o horário flexível e indicar no máximo uma sessão de treino por dia.',
    mealPlanRules:
      evaluationType === 'corporal'
        ? undefined
        : [
            'Usar exatamente estes períodos de refeição em cada dia: pequeno-almoço, almoço, lanche da tarde e jantar.',
            'O único lanche permitido é o lanche da tarde.',
            'Não criar lanche da manhã, ceia, snacks ou outros períodos de refeição.',
          ],
  })
}

// Dá ao modelo revisor o plano gerado e as restrições críticas.
export function buildReviewPrompt({
  planText,
  criticalRestrictions,
  evaluationType,
}) {
  const planRules =
    evaluationType === 'corporal'
      ? [
          'workoutPlan deve conter exatamente 7 strings, uma por dia da semana.',
          'Cada entrada de workoutPlan deve começar pelo dia. Não presumir um horário específico para treinar; deixar o horário flexível e indicar no máximo uma sessão de treino por dia.',
          'mealPlan deve ser um array vazio.',
          'Usar dias completos: Segunda-feira, Terça-feira, Quarta-feira, Quinta-feira, Sexta-feira, Sábado e Domingo.',
          'Quando não houver treino nesse dia, escrever claramente "Descanso".',
        ]
      : evaluationType === 'alimentar'
        ? [
            'mealPlan deve conter exatamente 7 strings, uma por dia da semana.',
            'Cada entrada de mealPlan deve conter exclusivamente estes quatro períodos, nesta ordem: pequeno-almoço, almoço, lanche da tarde e jantar.',
            'Cada entrada deve começar pelo dia e usar ponto e vírgula para separar os períodos, no formato: "Segunda-feira: pequeno-almoço: descrição; almoço: descrição; lanche da tarde: descrição; jantar: descrição".',
            'O único lanche permitido em mealPlan é o lanche da tarde. Remover qualquer lanche da manhã, ceia, snack ou outro período de refeição.',
            'workoutPlan deve ser um array vazio.',
            'Usar dias completos: Segunda-feira, Terça-feira, Quarta-feira, Quinta-feira, Sexta-feira, Sábado e Domingo.',
          ]
        : [
            'workoutPlan e mealPlan devem conter exatamente 7 strings cada, uma por dia da semana.',
            'Cada entrada de workoutPlan deve começar pelo dia. Não presumir um horário específico para treinar; deixar o horário flexível e indicar no máximo uma sessão de treino por dia.',
            'Cada entrada de mealPlan deve conter exclusivamente estes quatro períodos, nesta ordem: pequeno-almoço, almoço, lanche da tarde e jantar.',
            'Cada entrada alimentar deve começar pelo dia e usar ponto e vírgula para separar os períodos, no formato: "Segunda-feira: pequeno-almoço: descrição; almoço: descrição; lanche da tarde: descrição; jantar: descrição".',
            'O único lanche permitido em mealPlan é o lanche da tarde. Remover qualquer lanche da manhã, ceia, snack ou outro período de refeição.',
            'Usar dias completos: Segunda-feira, Terça-feira, Quarta-feira, Quinta-feira, Sexta-feira, Sábado e Domingo.',
            'Quando não houver treino nesse dia, escrever claramente "Descanso".',
          ]

  return JSON.stringify({
    task:
      'Rever o plano e devolver exatamente workoutPlan, mealPlan e recommendations.',
    evaluationType,
    criticalRestrictions,
    planText,
    rules: [
      'Cada campo deve ser um array de strings.',
      ...planRules,
      'recommendations deve conter pelo menos 3 itens.',
      'Não devolver markdown nem texto fora do JSON.',
    ],
  })
}
