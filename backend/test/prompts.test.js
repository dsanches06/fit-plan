import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildPlanPrompt,
  buildReviewPrompt,
} from '../src/utils/prompts.js'

function getReviewRules(evaluationType) {
  const prompt = buildReviewPrompt({
    planText: 'Plano semanal de teste',
    criticalRestrictions: [],
    evaluationType,
  })

  return JSON.parse(prompt).rules
}

test('corporal review requires only a seven-day workout plan', () => {
  const rules = getReviewRules('corporal')

  assert.ok(
    rules.includes(
      'workoutPlan deve conter exatamente 7 strings, uma por dia da semana.',
    ),
  )
  assert.ok(rules.includes('mealPlan deve ser um array vazio.'))
  assert.ok(
    !rules.some((rule) =>
      rule.includes('mealPlan deve conter exatamente 7 strings'),
    ),
  )
})

test('alimentar review requires only a seven-day meal plan', () => {
  const rules = getReviewRules('alimentar')

  assert.ok(
    rules.includes(
      'mealPlan deve conter exatamente 7 strings, uma por dia da semana.',
    ),
  )
  assert.ok(rules.includes('workoutPlan deve ser um array vazio.'))
  assert.ok(
    !rules.some((rule) =>
      rule.includes('workoutPlan deve conter exatamente 7 strings'),
    ),
  )
})

test('combined review requires both seven-day plans', () => {
  const rules = getReviewRules('ambas')

  assert.ok(
    rules.includes(
      'workoutPlan e mealPlan devem conter exatamente 7 strings cada, uma por dia da semana.',
    ),
  )
  assert.ok(!rules.some((rule) => rule.includes('array vazio')))
})

test('plan prompt passes all selected activity types and gym availability', () => {
  const prompt = JSON.parse(
    buildPlanPrompt({
      answers: {
        practicesSport: 'sim',
        weeklyFrequency: '3-4',
        gymFrequency: 'nunca',
        trainingType: ['caminhada', 'yoga', 'fitness'],
      },
      analysis: {},
      metrics: {},
      evaluationType: 'corporal',
    }),
  )

  assert.deepEqual(prompt.activityPreferences.selectedTypes, [
    'caminhada',
    'yoga',
    'fitness',
  ])
  assert.equal(prompt.activityPreferences.gymFrequency, 'nunca')
  assert.equal(
    prompt.activityPreferences.typeDefinitions.fitness,
    'Atividades gerais de fitness que podem ser feitas em casa ou ao ar livre.',
  )
  assert.match(prompt.outputRules, /não incluir atividades que exigem ginásio/)
})
