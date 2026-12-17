import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluationSchema } from '../src/schemas/evaluationSchemas.js'

const request = {
  answers: {
    age: 66,
    sex: 'feminino',
    height: 165,
    weight: 70,
    practicesSport: 'sim',
    weeklyFrequency: '1-2',
    gymFrequency: 'nunca',
    trainingType: ['caminhada'],
    healthConditions: [],
    usesSupplements: 'nao',
    goal: 'manter-peso',
    goalDetails: '',
    foodPreference: ['sem-restricoes'],
  },
  evaluationType: 'corporal',
}

test('accepts outdoor walking when gym frequency is never', () => {
  const parsed = evaluationSchema.parse(request)

  assert.deepEqual(parsed.answers.trainingType, ['caminhada'])
})

test('accepts gym activities without outside activity when the user attends a gym', () => {
  const parsed = evaluationSchema.parse({
    ...request,
    answers: {
      ...request.answers,
      practicesSport: 'nao',
      weeklyFrequency: '',
      gymFrequency: '1-2',
      trainingType: ['musculacao', 'cardio', 'yoga', 'fitness', 'outro'],
    },
  })

  assert.deepEqual(parsed.answers.trainingType, [
    'musculacao',
    'cardio',
    'yoga',
    'fitness',
    'outro',
  ])
})

test('rejects gym-required activity when gym frequency is never', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      trainingType: ['caminhada', 'cardio'],
    },
  })

  assert.equal(result.success, false)
})

test('rejects outside activity frequency when the user says they do not exercise outside the gym', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      practicesSport: 'nao',
      weeklyFrequency: '1-2',
    },
  })

  assert.equal(result.success, false)
})

test('rejects outdoor walking when the user does not exercise outside the gym', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      practicesSport: 'nao',
      weeklyFrequency: '',
      trainingType: ['caminhada'],
    },
  })

  assert.equal(result.success, false)
})

test('rejects other activity when neither outside activity nor gym attendance is selected', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      practicesSport: 'nao',
      weeklyFrequency: '',
      trainingType: ['outro'],
    },
  })

  assert.equal(result.success, false)
})

test('normalizes a legacy single activity to an array', () => {
  const parsed = evaluationSchema.parse({
    ...request,
    answers: {
      ...request.answers,
      gymFrequency: '1-2',
      trainingType: 'yoga',
    },
  })

  assert.deepEqual(parsed.answers.trainingType, ['yoga'])
})

test('rejects duplicate activity selections', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      gymFrequency: '1-2',
      trainingType: ['yoga', 'yoga'],
    },
  })

  assert.equal(result.success, false)
})
