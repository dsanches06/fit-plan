/**
 * @fileoverview Cálculos determinísticos feitos antes de chamar a IA.
 * Reduz tokens e evita que os modelos recalculem métricas básicas.
 */

// Define o fator de atividade usado na estimativa de calorias.
function getActivityFactor(answers) {
  if (answers.practicesSport === 'nao') {
    return 1.2
  }

  if (answers.weeklyFrequency === 'diaria') {
    return 1.725
  }

  if (
    answers.weeklyFrequency === '5-6' ||
    answers.weeklyFrequency === '3-4'
  ) {
    return 1.55
  }

  return 1.375
}

// Converte o IMC numa classificação de referência.
function getBmiStatus(bmi) {
  if (bmi < 18.5) return 'Abaixo do peso'
  if (bmi <= 24.9) return 'Peso saudável'
  if (bmi <= 29.9) return 'Excesso de peso'
  return 'Obesidade'
}

// Calcula IMC, metabolismo basal e calorias de manutenção/alvo.
export function calculateBaseMetrics(answers) {
  const { age, height, weight, sex } = answers
  const bmi = weight / (height / 100) ** 2
  let bmr = null

  if (sex === 'masculino') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5
  } else if (sex === 'feminino') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161
  }

  const activityFactor = getActivityFactor(answers)
  const maintenanceCalories = bmr
    ? Math.round(bmr * activityFactor)
    : null
  let targetCalories = maintenanceCalories

  if (maintenanceCalories && answers.goal === 'emagrecer') {
    targetCalories = Math.max(1200, maintenanceCalories - 400)
  } else if (maintenanceCalories && answers.goal === 'ganhar-massa') {
    targetCalories = maintenanceCalories + 300
  }

  return {
    bmi: Number(bmi.toFixed(1)),
    bmiStatus: getBmiStatus(bmi),
    bmr: bmr ? Math.round(bmr) : null,
    activityFactor,
    maintenanceCalories,
    targetCalories,
    isSenior: age > 65,
  }
}
