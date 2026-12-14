import assert from 'node:assert/strict'
import test from 'node:test'
import createEvaluationPipeline from '../src/genai/evaluationPipeline.js'
import { AIProviderError } from '../src/genai/errors.js'

const answers = {
  age: 30,
  sex: 'masculino',
  height: 175,
  weight: 75,
  practicesSport: 'nao',
  weeklyFrequency: '',
  gymFrequency: 'nunca',
  trainingType: [],
  healthConditions: [],
  usesSupplements: 'nao',
  goal: 'emagrecer',
  goalDetails: '',
  foodPreference: ['sem-restricoes'],
}

const mealPlan = [
  'Segunda-feira: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Terça-feira: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Quarta-feira: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Quinta-feira: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Sexta-feira: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Sábado: pequeno-almoço, almoço, lanche da tarde e jantar.',
  'Domingo: pequeno-almoço, almoço, lanche da tarde e jantar.',
]

function createPipeline({ planProvider, planFallbackProviders }) {
  return createEvaluationPipeline({
    analysisProvider: {
      async generateJson() {
        return JSON.stringify({
          profileSummary: 'Perfil de teste',
          criticalRestrictions: [],
          riskFlags: [],
        })
      },
    },
    planProvider,
    planFallbackProviders,
    reviewProvider: {
      async generateJson() {
        return JSON.stringify({
          workoutPlan: [],
          mealPlan,
          recommendations: ['Recomendação 1', 'Recomendação 2', 'Recomendação 3'],
        })
      },
    },
  })
}

test('tries Groq plan models in order and advances after transient failures', async () => {
  const groqCalls = []
  const pipeline = createPipeline({
    planProvider: {
      name: 'Gemini',
      model: 'gemini-3.8-flash',
      async generateText() {
        throw new AIProviderError(
          'Gemini indisponível',
          Object.assign(new Error('Service unavailable'), { status: 503 }),
          { retryable: true },
        )
      },
    },
    planFallbackProviders: [
      {
        name: 'Groq',
        model: 'qwen/qwen3.8-27b',
        async generateText() {
          groqCalls.push(this.model)
          throw new AIProviderError(
            'Qwen indisponível',
            Object.assign(new Error('Rate limit exceeded'), { status: 429 }),
            { retryable: true },
          )
        },
      },
      {
        name: 'Groq',
        model: 'openai/gpt-oss-20b',
        async generateText() {
          groqCalls.push(this.model)
          return 'Plano alimentar de sete dias.'
        },
      },
      {
        name: 'Groq',
        model: 'openai/gpt-oss-120b',
        async generateText() {
          groqCalls.push(this.model)
          return 'Não deve ser chamado.'
        },
      },
    ],
  })

  const result = await pipeline.evaluate({
    answers,
    evaluationType: 'alimentar',
  })

  assert.deepEqual(groqCalls, [
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-20b',
  ])
  assert.equal(result.workoutPlan.length, 0)
  assert.equal(result.mealPlan.length, 7)
})

test('stops after the last Groq plan model fails', async () => {
  const groqCalls = []
  const pipeline = createPipeline({
    planProvider: {
      name: 'Gemini',
      model: 'gemini-3.8-flash',
      async generateText() {
        throw new AIProviderError(
          'Gemini indisponível',
          Object.assign(new Error('Service unavailable'), { status: 503 }),
          { retryable: true },
        )
      },
    },
    planFallbackProviders: [
      {
        name: 'Groq',
        model: 'qwen/qwen3.8-27b',
        async generateText() {
          groqCalls.push(this.model)
          throw new AIProviderError(
            'Qwen indisponível',
            Object.assign(new Error('Service unavailable'), { status: 503 }),
            { retryable: true },
          )
        },
      },
      {
        name: 'Groq',
        model: 'openai/gpt-oss-20b',
        async generateText() {
          groqCalls.push(this.model)
          throw new AIProviderError(
            'GPT-OSS indisponível',
            Object.assign(new Error('Service unavailable'), { status: 503 }),
            { retryable: true },
          )
        },
      },
      {
        name: 'Groq',
        model: 'openai/gpt-oss-120b',
        async generateText() {
          groqCalls.push(this.model)
          throw new AIProviderError(
            'GPT-OSS indisponível',
            Object.assign(new Error('Service unavailable'), { status: 503 }),
            { retryable: true },
          )
        },
      },
    ],
  })

  await assert.rejects(
    pipeline.evaluate({ answers, evaluationType: 'alimentar' }),
    { code: 'AI_PROVIDER_ERROR' },
  )
  assert.deepEqual(groqCalls, [
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-20b',
    'openai/gpt-oss-120b',
  ])
})

test('does not use Groq for non-retryable Gemini failures', async () => {
  let groqCalls = 0
  const pipeline = createPipeline({
    planProvider: {
      name: 'Gemini',
      model: 'gemini-3.8-flash',
      async generateText() {
        throw new AIProviderError(
          'Pedido Gemini inválido',
          Object.assign(new Error('Invalid request'), { status: 400 }),
        )
      },
    },
    planFallbackProviders: [{
      name: 'Groq',
      model: 'qwen/qwen3.8-27b',
      async generateText() {
        groqCalls += 1
        return 'Plano alimentar de sete dias.'
      },
    }],
  })

  await assert.rejects(
    pipeline.evaluate({ answers, evaluationType: 'alimentar' }),
    { code: 'AI_PROVIDER_ERROR' },
  )
  assert.equal(groqCalls, 0)
})
