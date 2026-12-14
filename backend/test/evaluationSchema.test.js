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
    trainingType: ['caminhada', 'yoga', 'fitness'],
    healthConditions: [],
    usesSupplements: 'nao',
    goal: 'manter-peso',
    goalDetails: '',
    foodPreference: ['sem-restricoes'],
  },
  evaluationType: 'corporal',
}

test('accepts multiple activities that do not require a gym', () => {
  const parsed = evaluationSchema.parse(request)

  assert.deepEqual(parsed.answers.trainingType, [
    'caminhada',
    'yoga',
    'fitness',
  ])
})

test('rejects gym-required activity when gym frequency is never', () => {
  const result = evaluationSchema.safeParse({
    ...request,
    answers: {
      ...request.answers,
      trainingType: ['caminhada', 'esteira'],
    },
  })

  assert.equal(result.success, false)
})

test('rejects activity types when the user does not practice physical activity', () => {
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

test('normalizes a legacy single activity to an array', () => {
  const parsed = evaluationSchema.parse({
    ...request,
    answers: {
      ...request.answers,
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
      trainingType: ['yoga', 'yoga'],
    },
  })

  assert.equal(result.success, false)
})
