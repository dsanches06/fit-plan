import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateBaseMetrics } from '../src/utils/baseCalculations.js'

const answers = {
  age: 30,
  height: 175,
  weight: 75,
  sex: 'masculino',
  practicesSport: 'nao',
  weeklyFrequency: '',
  gymFrequency: 'nunca',
  goal: 'manter-peso',
}

test('uses gym frequency when there is no activity outside the gym', () => {
  const metrics = calculateBaseMetrics({
    ...answers,
    gymFrequency: '1-2',
  })

  assert.equal(metrics.activityFactor, 1.375)
})

test('uses the higher frequency when outside and gym activity are both selected', () => {
  const metrics = calculateBaseMetrics({
    ...answers,
    practicesSport: 'sim',
    weeklyFrequency: '1-2',
    gymFrequency: '5+',
  })

  assert.equal(metrics.activityFactor, 1.725)
})

test('uses the sedentary factor when neither outside nor gym activity is selected', () => {
  const metrics = calculateBaseMetrics(answers)

  assert.equal(metrics.activityFactor, 1.2)
})
