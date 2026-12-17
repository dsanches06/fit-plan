import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildAnalysisPrompt,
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

test('analysis prompt distinguishes outside activity from gym attendance', () => {
  const prompt = JSON.parse(
    buildAnalysisPrompt({
      answers: { practicesSport: 'nao', gymFrequency: '1-2' },
      metrics: {},
      evaluationType: 'corporal',
    }),
  )

  assert.match(prompt.activityContext, /fora do ginásio/)
  assert.match(prompt.activityContext, /forma independente/)
})

test('plan prompt passes all selected activity types and gym availability', () => {
  const prompt = JSON.parse(
    buildPlanPrompt({
      answers: {
        practicesSport: 'nao',
        weeklyFrequency: '',
        gymFrequency: '1-2',
        trainingType: ['musculacao', 'yoga', 'fitness'],
      },
      analysis: {},
      metrics: {},
      evaluationType: 'corporal',
    }),
  )

  assert.deepEqual(prompt.activityPreferences.selectedTypes, [
    'musculacao',
    'yoga',
    'fitness',
  ])
  assert.equal(prompt.activityPreferences.gymFrequency, '1-2')
  assert.match(
    prompt.activityPreferences.practicesSportMeaning,
    /fora do ginásio/,
  )
  assert.equal(
    prompt.activityPreferences.typeDefinitions.fitness,
    'Atividade de fitness realizada no ginásio.',
  )
  assert.match(prompt.outputRules, /não significa ausência de treino no ginásio/)
  assert.match(prompt.outputRules, /não incluir atividades que exigem ginásio/)
})
