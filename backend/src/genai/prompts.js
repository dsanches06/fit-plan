/**
 * @fileoverview Prompts e construção das mensagens das três etapas da IA.
 * Os prompts exigem JSON nas etapas de análise e revisão.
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
export function buildPlanPrompt({ analysis, metrics, evaluationType }) {
  return JSON.stringify({
    task:
      'Criar um plano detalhado em português. Respeitar o tipo de avaliação indicado.',
    evaluationType,
    analysis,
    calculatedMetrics: metrics,
    outputRules:
      evaluationType === 'corporal'
        ? 'Criar apenas plano de treino e atividade física.'
        : evaluationType === 'alimentar'
          ? 'Criar apenas plano alimentar.'
          : 'Criar plano de treino e plano alimentar.',
  })
}

// Dá ao modelo revisor o plano gerado e as restrições críticas.
export function buildReviewPrompt({
  planText,
  criticalRestrictions,
  evaluationType,
}) {
  return JSON.stringify({
    task:
      'Rever o plano e devolver exatamente workoutPlan, mealPlan e recommendations.',
    evaluationType,
    criticalRestrictions,
    planText,
    rules: [
      'Cada campo deve ser um array de strings.',
      'Para corporal, mealPlan deve ser [].',
      'Para alimentar, workoutPlan deve ser [].',
      'Para ambas, ambos os planos devem ser preenchidos.',
      'recommendations deve conter pelo menos 3 itens.',
      'Não devolver markdown nem texto fora do JSON.',
    ],
  })
}
