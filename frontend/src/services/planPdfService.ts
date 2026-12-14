/**
 * @fileoverview Geração e download de planos FitPlan em páginas A4.
 */

import { jsPDF } from 'jspdf'
import logoAsset from '../assets/logo.png'
import alimentarPlanImage from '../assets/plano_alimentar.png'
import corporalPlanImage from '../assets/plano_corporal.png'
import {
  formatAnswer,
  formatCalories,
  formatGoal,
  formatPlanType,
  getMealPlanHighlight,
  getWorkoutPlanSummary,
  MEAL_PERIOD_LABELS,
  parseMealDay,
  parseWorkoutDay,
  PLAN_PDF_BORDER,
  PLAN_PDF_CONTENT_WIDTH,
  PLAN_PDF_DARK,
  PLAN_PDF_FOOD_PREFERENCE_LABELS,
  PLAN_PDF_LIGHT,
  PLAN_PDF_MARGIN,
  PLAN_PDF_MUTED,
  PLAN_PDF_PAGE_HEIGHT,
  PLAN_PDF_PAGE_WIDTH,
  PLAN_PDF_PRIMARY,
} from '../utils'
import type { Answers, EvaluationResult, EvaluationType } from '../types'

type PlanPdfRequest = {
  answers: Answers
  evaluationType: EvaluationType
  result: EvaluationResult
}

type PdfImages = {
  logo: string
  corporal: string
  alimentar: string
}

type PdfLayout = {
  pdf: jsPDF
  title: string
  logo: string
  pageNumber: number
  y: number
}

type PdfColumn = {
  label: string
  width: number
}

type PdfTableRow = {
  day: string
  detail: string
  values: string[]
}

const PAGE_WIDTH = PLAN_PDF_PAGE_WIDTH
const PAGE_HEIGHT = PLAN_PDF_PAGE_HEIGHT
const MARGIN = PLAN_PDF_MARGIN
const CONTENT_WIDTH = PLAN_PDF_CONTENT_WIDTH
const CONTENT_BOTTOM = PAGE_HEIGHT - 19
const PRIMARY = PLAN_PDF_PRIMARY
const DARK = PLAN_PDF_DARK
const MUTED = PLAN_PDF_MUTED
const LIGHT = PLAN_PDF_LIGHT
const BORDER = PLAN_PDF_BORDER
const foodPreferenceLabels = PLAN_PDF_FOOD_PREFERENCE_LABELS

async function loadPdfImage(
  source: string,
  format: 'image/jpeg' | 'image/png',
): Promise<string> {
  const image = new Image()
  image.src = source
  await image.decode()

  const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Não foi possível preparar uma imagem para o PDF.')
  }

  if (format === 'image/jpeg') {
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return format === 'image/png'
    ? canvas.toDataURL(format)
    : canvas.toDataURL(format, 0.84)
}

async function loadPdfImages(): Promise<PdfImages> {
  const [logo, corporal, alimentar] = await Promise.all([
    loadPdfImage(logoAsset, 'image/png'),
    loadPdfImage(corporalPlanImage, 'image/jpeg'),
    loadPdfImage(alimentarPlanImage, 'image/jpeg'),
  ])

  return { logo, corporal, alimentar }
}

function drawHeader(
  pdf: jsPDF,
  title: string,
  logo: string,
  pageNumber: number,
) {
  pdf.setFillColor(...PRIMARY)
  pdf.roundedRect(MARGIN, 8, CONTENT_WIDTH, 27, 4, 4, 'F')
  pdf.setFillColor(45, 212, 191)
  pdf.rect(MARGIN + 2, 33, CONTENT_WIDTH - 4, 1, 'F')

  addContainedImage(pdf, logo, 'PNG', MARGIN + 4, 11, 18, 19)

  pdf.setTextColor(255, 255, 255)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  pdf.text('FitPlan AI', MARGIN + 26, 19)

  pdf.setFontSize(9)
  pdf.text(title, MARGIN + 26, 27)

  pdf.setDrawColor(153, 246, 228)
  pdf.setLineWidth(0.35)
  pdf.line(PAGE_WIDTH - MARGIN - 65, 13, PAGE_WIDTH - MARGIN - 65, 30)

  pdf.setFont('helvetica', 'italic')
  pdf.setFontSize(7.5)
  pdf.text(
    'Cuide do seu corpo. Alcance os seus objetivos.',
    PAGE_WIDTH - MARGIN - 4,
    19,
    { align: 'right', maxWidth: 58 },
  )

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(6.5)
  pdf.text(
    `Página ${pageNumber}`,
    PAGE_WIDTH - MARGIN - 4,
    27,
    { align: 'right' },
  )
}

function addContainedImage(
  pdf: jsPDF,
  imageData: string,
  format: 'JPEG' | 'PNG',
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
) {
  const dimensions = pdf.getImageProperties(imageData)
  const scale = Math.min(
    maxWidth / dimensions.width,
    maxHeight / dimensions.height,
  )
  const width = dimensions.width * scale
  const height = dimensions.height * scale

  pdf.addImage(
    imageData,
    format,
    x + (maxWidth - width) / 2,
    y + (maxHeight - height) / 2,
    width,
    height,
  )
}

function wrapPdfText(pdf: jsPDF, text: string, width: number) {
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .split(/\r?\n/)
    .flatMap((line) => {
      const normalized = line.replace(/\s+/g, ' ').trim()
      return normalized ? pdf.splitTextToSize(normalized, width) : []
    })
}

function drawClippedText(
  pdf: jsPDF,
  lines: string[],
  x: number,
  y: number,
  clipX: number,
  clipY: number,
  clipWidth: number,
  clipHeight: number,
  lineHeightFactor: number,
) {
  pdf.saveGraphicsState()
  pdf.rect(clipX, clipY, clipWidth, clipHeight, null)
  pdf.clip()
  pdf.discardPath()
  pdf.setCharSpace(0)
  pdf.text(lines, x, y, { lineHeightFactor })
  pdf.restoreGraphicsState()
}

function drawSectionBar(
  pdf: jsPDF,
  title: string,
  y: number,
  width = CONTENT_WIDTH,
  x = MARGIN,
) {
  pdf.setFillColor(...PRIMARY)
  pdf.roundedRect(x, y, width, 8, 2, 2, 'F')
  pdf.setTextColor(255, 255, 255)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9)
  pdf.text(title, x + 4, y + 5.4, { maxWidth: width - 8 })
}

function drawMetricCard(
  pdf: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height = 16,
  detail?: string,
) {
  pdf.setFillColor(...LIGHT)
  pdf.setDrawColor(...BORDER)
  pdf.setLineWidth(0.25)
  pdf.roundedRect(x, y, width, height, 1.8, 1.8, 'FD')

  pdf.setTextColor(...MUTED)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(6)
  const labelLines = pdf.splitTextToSize(label, width - 5)
  pdf.text(labelLines, x + 2.5, y + 4)

  pdf.setTextColor(...DARK)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8)
  const valueLines = pdf.splitTextToSize(value, width - 5)
  const valueY = y + 8.5 + Math.max(0, labelLines.length - 1) * 2.4
  pdf.text(valueLines, x + 2.5, valueY, { maxWidth: width - 5 })

  if (detail) {
    pdf.setTextColor(...MUTED)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(5.8)
    const detailLines = pdf.splitTextToSize(detail, width - 5)
    pdf.text(detailLines, x + 2.5, y + height - 2.3 - (detailLines.length - 1) * 2)
  }
}

function drawCompactMetric(
  pdf: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  pdf.setFillColor(...LIGHT)
  pdf.setDrawColor(...BORDER)
  pdf.roundedRect(x, y, width, height, 1.2, 1.2, 'FD')

  pdf.setTextColor(...MUTED)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(4.8)
  pdf.text(pdf.splitTextToSize(label, width - 3), x + 1.5, y + 3.2)

  pdf.setTextColor(...DARK)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(5.6)
  pdf.text(pdf.splitTextToSize(value, width - 3), x + 1.5, y + 7.3)
}

function drawPreferenceCard(
  pdf: jsPDF,
  title: string,
  preferences: string[],
  x: number,
  y: number,
  width: number,
  height: number,
) {
  pdf.setFillColor(...LIGHT)
  pdf.setDrawColor(...BORDER)
  pdf.roundedRect(x, y, width, height, 1.5, 1.5, 'FD')

  pdf.setTextColor(...PRIMARY)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(6)
  pdf.text(title, x + 2.5, y + 4.5, { maxWidth: width - 5 })

  pdf.setTextColor(...DARK)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(5.2)
  let textY = y + 8.5

  preferences.forEach((preference) => {
    const lines = pdf.splitTextToSize(preference, width - 9)
    pdf.setFillColor(...PRIMARY)
    pdf.circle(x + 3.5, textY - 0.7, 0.55, 'F')
    pdf.text(lines, x + 5.5, textY, {
      maxWidth: width - 8,
      lineHeightFactor: 1.1,
    })
    textY += lines.length * 2.35 + 0.8
  })
}

function drawUserSummary(
  layout: PdfLayout,
  request: PlanPdfRequest,
  image: string,
) {
  const { pdf } = layout
  const { answers, result } = request
  const y = layout.y
  const panelHeight = 43
  const imageWidth = 62
  const gridWidth = CONTENT_WIDTH - imageWidth - 8
  const gap = 2
  const cardWidth = (gridWidth - gap * 2) / 3
  const cardHeight = 17
  const cardX = MARGIN + 3
  const cardY = y + 11
  const age = Number(answers.age)
  const metrics = [
    { label: 'Idade', value: `${answers.age} anos` },
    { label: 'Altura', value: `${answers.height} cm` },
    { label: 'Peso atual', value: `${answers.weight} kg` },
    {
      label: 'IMC',
      value: result.metrics.bmi.toFixed(1),
      detail: result.metrics.bmiStatus,
    },
    {
      label:
        request.evaluationType === 'alimentar'
          ? 'Calorias diárias'
          : 'Calorias alvo',
      value: formatCalories(result.metrics.targetCalories),
    },
    { label: 'Perfil', value: age > 65 ? 'Sénior' : 'Adulto' },
  ]

  drawSectionBar(pdf, 'Resumo dos seus dados', y)
  pdf.setFillColor(255, 255, 255)
  pdf.setDrawColor(...BORDER)
  pdf.roundedRect(MARGIN, y + 8, CONTENT_WIDTH, panelHeight, 2, 2, 'FD')

  metrics.forEach((metric, index) => {
    const column = index % 3
    const row = Math.floor(index / 3)
    drawMetricCard(
      pdf,
      metric.label,
      metric.value,
      cardX + column * (cardWidth + gap),
      cardY + row * (cardHeight + 2),
      cardWidth,
      cardHeight,
      metric.detail,
    )
  })

  addContainedImage(
    pdf,
    image,
    'JPEG',
    MARGIN + CONTENT_WIDTH - imageWidth - 3,
    y + 10,
    imageWidth,
    panelHeight - 3,
  )
  layout.y = y + 8 + panelHeight + 4
}

function drawCombinedUserSummary(layout: PdfLayout, request: PlanPdfRequest) {
  const { pdf } = layout
  const { answers, result } = request
  const y = layout.y
  const gap = 2
  const cardWidth = (CONTENT_WIDTH - 6 - gap * 2) / 3
  const cardHeight = 15
  const data = [
    { label: 'Idade', value: `${answers.age} anos` },
    { label: 'Altura', value: `${answers.height} cm` },
    { label: 'Peso atual', value: `${answers.weight} kg` },
    {
      label: 'IMC',
      value: result.metrics.bmi.toFixed(1),
      detail: result.metrics.bmiStatus,
    },
    {
      label: 'Calorias diárias',
      value: formatCalories(result.metrics.targetCalories),
    },
    {
      label: 'Perfil',
      value: Number(answers.age) > 65 ? 'Sénior' : 'Adulto',
    },
  ]

  drawSectionBar(pdf, 'Resumo dos seus dados', y)
  pdf.setFillColor(255, 255, 255)
  pdf.setDrawColor(...BORDER)
  pdf.roundedRect(MARGIN, y + 8, CONTENT_WIDTH, 36, 2, 2, 'FD')

  data.forEach((metric, index) => {
    const column = index % 3
    const row = Math.floor(index / 3)
    drawMetricCard(
      pdf,
      metric.label,
      metric.value,
      MARGIN + 3 + column * (cardWidth + gap),
      y + 10 + row * (cardHeight + 1.5),
      cardWidth,
      cardHeight,
      metric.detail,
    )
  })

  layout.y = y + 47
}

function getDietaryHighlights(request: PlanPdfRequest) {
  const selectedPreferences = request.answers.foodPreference.map((value) =>
    formatAnswer(value, foodPreferenceLabels),
  )
  const planHighlights = [
    ...new Set(request.result.mealPlan.map(getMealPlanHighlight)),
  ]

  return [...selectedPreferences, ...planHighlights].slice(0, 3)
}

function drawCombinedPlanCards(
  layout: PdfLayout,
  request: PlanPdfRequest,
  images: PdfImages,
) {
  const { pdf } = layout
  const { answers, result } = request
  const y = layout.y
  const gap = 3
  const panelWidth = (CONTENT_WIDTH - gap) / 2
  const panelHeight = 68
  const firstX = MARGIN
  const secondX = MARGIN + panelWidth + gap
  const workoutSummary = getWorkoutPlanSummary(result.workoutPlan)
  const dietaryHighlights = getDietaryHighlights(request)

  ;[firstX, secondX].forEach((x) => {
    pdf.setFillColor(255, 255, 255)
    pdf.setDrawColor(...BORDER)
    pdf.roundedRect(x, y, panelWidth, panelHeight, 2, 2, 'FD')
  })

  drawSectionBar(pdf, 'Plano Corporal Personalizado', y, panelWidth, firstX)
  drawSectionBar(
    pdf,
    'Plano Alimentar Personalizado',
    y,
    panelWidth,
    secondX,
  )

  const bodyMetrics = [
    ['Tipo de plano', formatPlanType('corporal')],
    ['Objetivo', formatGoal(answers.goal)],
    ['IMC', result.metrics.bmi.toFixed(1)],
    ['Calorias alvo', formatCalories(result.metrics.targetCalories)],
    ['BMR', formatCalories(result.metrics.bmr)],
    ['Manutenção', formatCalories(result.metrics.maintenanceCalories)],
    ['Fator atividade', result.metrics.activityFactor.toFixed(2)],
    ['Perfil', result.metrics.isSenior ? 'Sénior' : 'Adulto'],
  ]
  const bodyGap = 1.5
  const bodyMetricWidth = (panelWidth - 8 - bodyGap * 3) / 4
  const bodyMetricHeight = 13

  bodyMetrics.forEach(([label, value], index) => {
    const column = index % 4
    const row = Math.floor(index / 4)
    drawCompactMetric(
      pdf,
      label,
      value,
      firstX + 2.5 + column * (bodyMetricWidth + bodyGap),
      y + 10 + row * (bodyMetricHeight + 1.5),
      bodyMetricWidth,
      bodyMetricHeight,
    )
  })

  drawMetricCard(
    pdf,
    'Total de treino',
    `${workoutSummary.trainingDays} dias`,
    firstX + 2.5,
    y + 40,
    25,
    23,
    'por semana',
  )
  drawPreferenceCard(
    pdf,
    'Preferências corporais',
    workoutSummary.highlights,
    firstX + 29.5,
    y + 40,
    panelWidth - 32,
    23,
  )

  const foodMetrics = [
    ['Tipo de plano', 'Plano semanal'],
    ['Refeições', `${MEAL_PERIOD_LABELS.length} por dia`],
    ['Calorias diárias', formatCalories(result.metrics.targetCalories)],
  ]
  const foodMetricGap = 1.5
  const foodMetricWidth = (panelWidth - 8 - foodMetricGap * 2) / 3

  foodMetrics.forEach(([label, value], index) => {
    drawCompactMetric(
      pdf,
      label,
      value,
      secondX + 2.5 + index * (foodMetricWidth + foodMetricGap),
      y + 10,
      foodMetricWidth,
      14,
    )
  })

  drawPreferenceCard(
    pdf,
    'Preferências alimentares',
    dietaryHighlights.length > 0 ? dietaryHighlights : ['Sem destaques'],
    secondX + 2.5,
    y + 29,
    panelWidth - 38,
    31,
  )

  addContainedImage(
    pdf,
    images.alimentar,
    'JPEG',
    secondX + panelWidth - 34,
    y + 31,
    31,
    29,
  )

  layout.y = y + panelHeight + 4
}

function startNextPage(layout: PdfLayout) {
  layout.pdf.addPage()
  layout.pageNumber += 1
  drawHeader(
    layout.pdf,
    `${layout.title} · Continuação`,
    layout.logo,
    layout.pageNumber,
  )
  layout.y = 40
}

function drawTableHeading(
  pdf: jsPDF,
  columns: PdfColumn[],
  y: number,
) {
  const headerHeight = 9
  pdf.setFillColor(204, 251, 241)
  pdf.setDrawColor(...BORDER)
  pdf.rect(MARGIN, y, CONTENT_WIDTH, headerHeight, 'FD')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(6.2)
  pdf.setTextColor(...DARK)

  let x = MARGIN
  columns.forEach(({ label, width }) => {
    const lines = pdf.splitTextToSize(label, width - 3)
    pdf.text(lines, x + 1.5, y + 3.5)
    x += width
    pdf.line(x, y, x, y + headerHeight)
  })

  return y + headerHeight
}

function drawTableRows(
  layout: PdfLayout,
  title: string,
  columns: PdfColumn[],
  rows: PdfTableRow[],
) {
  if (rows.length === 0) {
    return
  }

  const lineHeight = 2.65
  const paddingY = 3
  const bodyFontSize = 6.3
  const dayWidth = columns[0].width - 8

  drawSectionBar(layout.pdf, title, layout.y)
  layout.y += 8
  layout.y = drawTableHeading(layout.pdf, columns, layout.y)

  rows.forEach((row, index) => {
    layout.pdf.setFont('helvetica', 'normal')
    layout.pdf.setFontSize(bodyFontSize)
    const dayLines = wrapPdfText(layout.pdf, row.day, dayWidth)
    layout.pdf.setFontSize(5.5)
    const detailLines = wrapPdfText(layout.pdf, row.detail, dayWidth)
    layout.pdf.setFontSize(bodyFontSize)
    const valueLines = row.values.map((value, valueIndex) =>
      wrapPdfText(
        layout.pdf,
        value,
        columns[valueIndex + 1].width - 8,
      ),
    )
    const lineCount = Math.max(
      dayLines.length + detailLines.length,
      ...valueLines.map((lines) => lines.length),
    )
    const rowHeight = Math.max(10.5, lineCount * lineHeight + paddingY * 2)

    if (layout.y + rowHeight > CONTENT_BOTTOM) {
      startNextPage(layout)
      drawSectionBar(layout.pdf, `${title} · Continuação`, layout.y)
      layout.y += 8
      layout.y = drawTableHeading(layout.pdf, columns, layout.y)
    }

    const { pdf } = layout
    if (index % 2 === 0) {
      pdf.setFillColor(255, 255, 255)
    } else {
      pdf.setFillColor(248, 253, 252)
    }
    pdf.setDrawColor(...BORDER)
    pdf.setLineWidth(0.2)
    pdf.rect(MARGIN, layout.y, CONTENT_WIDTH, rowHeight, 'FD')

    let columnX = MARGIN
    columns.slice(0, -1).forEach(({ width }) => {
      columnX += width
      pdf.line(columnX, layout.y, columnX, layout.y + rowHeight)
    })

    let x = MARGIN + columns[0].width
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(bodyFontSize)
    pdf.setTextColor(...DARK)

    valueLines.forEach((lines, valueIndex) => {
      const cellWidth = columns[valueIndex + 1].width
      drawClippedText(
        pdf,
        lines,
        x + 2,
        layout.y + paddingY + 1.8,
        x + 0.5,
        layout.y + 0.5,
        cellWidth - 1,
        rowHeight - 1,
        1.1,
      )
      x += cellWidth
    })

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(6.3)
    drawClippedText(
      pdf,
      dayLines,
      MARGIN + 2,
      layout.y + paddingY + 1.8,
      MARGIN + 0.5,
      layout.y + 0.5,
      columns[0].width - 1,
      rowHeight - 1,
      1.1,
    )
    if (detailLines.length > 0) {
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(5.5)
      const detailY =
        layout.y + paddingY + 2 + dayLines.length * lineHeight
      drawClippedText(
        pdf,
        detailLines,
        MARGIN + 2,
        detailY,
        MARGIN + 0.5,
        layout.y + 0.5,
        columns[0].width - 1,
        rowHeight - 1,
        1.1,
      )
    }

    layout.y += rowHeight
  })

  layout.y += 4
}

function drawRecommendations(
  layout: PdfLayout,
  recommendations: string[],
) {
  if (recommendations.length === 0) {
    return
  }

  const { pdf } = layout
  const columns = 3
  const gap = 2
  const cardWidth = (CONTENT_WIDTH - gap * (columns - 1)) / columns
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(6.2)
  const wrapped = recommendations.map((item) =>
    wrapPdfText(pdf, item, cardWidth - 14),
  )
  const rows = Array.from(
    { length: Math.ceil(recommendations.length / columns) },
    (_, rowIndex) => {
      const start = rowIndex * columns
      return wrapped.slice(start, start + columns)
    },
  )
  const rowHeights = rows.map((row) =>
    Math.max(23, ...row.map((lines) => 15 + lines.length * 2.7)),
  )
  const totalHeight = 10 + rowHeights.reduce((sum, height) => sum + height + 2, 0)

  if (layout.y + totalHeight > CONTENT_BOTTOM) {
    startNextPage(layout)
  }

  drawSectionBar(pdf, 'Recomendações', layout.y)
  layout.y += 10

  rows.forEach((row, rowIndex) => {
    const cardHeight = rowHeights[rowIndex]
    row.forEach((lines, columnIndex) => {
      const x = MARGIN + columnIndex * (cardWidth + gap)
      pdf.setFillColor(...LIGHT)
      pdf.setDrawColor(...BORDER)
      pdf.roundedRect(x, layout.y, cardWidth, cardHeight, 2, 2, 'FD')

      pdf.setFillColor(204, 251, 241)
      pdf.circle(x + cardWidth / 2, layout.y + 6, 3, 'F')
      pdf.setDrawColor(...PRIMARY)
      pdf.setLineWidth(0.6)
      pdf.line(x + cardWidth / 2 - 1.2, layout.y + 6, x + cardWidth / 2 - 0.2, layout.y + 7)
      pdf.line(x + cardWidth / 2 - 0.2, layout.y + 7, x + cardWidth / 2 + 1.5, layout.y + 4.8)

      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(6.2)
      pdf.setTextColor(...DARK)
      drawClippedText(
        pdf,
        lines,
        x + 4,
        layout.y + 13,
        x + 2,
        layout.y + 11,
        cardWidth - 4,
        cardHeight - 13,
        1.15,
      )
    })

    layout.y += cardHeight + 2
  })
}

function buildWorkoutRows(entries: string[]): PdfTableRow[] {
  return entries.map((entry, index) => {
    const day = parseWorkoutDay(entry, index)
    return {
      day: day.day,
      detail: `Dia ${index + 1}`,
      values: [day.plan, day.highlights.join('\n')],
    }
  })
}

function buildMealRows(entries: string[]): PdfTableRow[] {
  return entries.map((entry, index) => {
    const day = parseMealDay(entry, index)
    return {
      day: day.day,
      detail: `Dia ${index + 1}`,
      values: [...day.meals, day.highlight],
    }
  })
}

function drawFooter(pdf: jsPDF, pageNumber: number, pageCount: number) {
  const y = PAGE_HEIGHT - 9
  pdf.setFillColor(204, 251, 241)
  pdf.rect(0, y, PAGE_WIDTH, 9, 'F')
  pdf.setTextColor(...PRIMARY)
  pdf.setFont('helvetica', 'italic')
  pdf.setFontSize(8)
  pdf.text('FitPlan AI', PAGE_WIDTH / 2, y + 4, { align: 'center' })
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(6)
  pdf.text('O seu plano, o seu progresso.', PAGE_WIDTH / 2, y + 7, {
    align: 'center',
  })
  pdf.text(`${pageNumber} / ${pageCount}`, PAGE_WIDTH - MARGIN, y + 5.5, {
    align: 'right',
  })
}

function drawIndividualPlan(
  layout: PdfLayout,
  request: PlanPdfRequest,
  images: PdfImages,
) {
  const { result, evaluationType } = request
  drawUserSummary(
    layout,
    request,
    evaluationType === 'corporal' ? images.corporal : images.alimentar,
  )

  if (evaluationType === 'corporal') {
    const workoutTitle = result.metrics.isSenior
      ? 'Plano Semanal de Atividade Física'
      : 'Plano Semanal de Treino'
    drawTableRows(
      layout,
      workoutTitle,
      [
        { label: 'Dia da semana', width: 25 },
        { label: 'Plano de treino', width: 101 },
        { label: 'Destaques', width: CONTENT_WIDTH - 126 },
      ],
      buildWorkoutRows(result.workoutPlan),
    )
  } else {
    drawTableRows(
      layout,
      'Plano Semanal Alimentar',
      [
        { label: 'Dia da semana', width: 23 },
        { label: 'Pequeno-almoço', width: 31 },
        { label: 'Almoço', width: 31 },
        { label: 'Lanche', width: 31 },
        { label: 'Jantar', width: 31 },
        { label: 'Destaques', width: CONTENT_WIDTH - 147 },
      ],
      buildMealRows(result.mealPlan),
    )
  }

  drawRecommendations(layout, result.recommendations)
}

function drawCombinedPlan(
  layout: PdfLayout,
  request: PlanPdfRequest,
  images: PdfImages,
) {
  drawCombinedUserSummary(layout, request)
  drawCombinedPlanCards(layout, request, images)
  drawTableRows(
    layout,
    'Plano Corporal Personalizado Detalhado',
    [
      { label: 'Dia da semana', width: 25 },
      { label: 'Plano de treino', width: 101 },
      { label: 'Destaques', width: CONTENT_WIDTH - 126 },
    ],
    buildWorkoutRows(request.result.workoutPlan),
  )

  startNextPage(layout)
  drawTableRows(
    layout,
    'Plano Semanal Alimentar Detalhado',
    [
      { label: 'Dia da semana', width: 23 },
      { label: 'Pequeno-almoço', width: 31 },
      { label: 'Almoço', width: 31 },
      { label: 'Lanche', width: 31 },
      { label: 'Jantar', width: 31 },
      { label: 'Destaques', width: CONTENT_WIDTH - 147 },
    ],
    buildMealRows(request.result.mealPlan),
  )
  drawRecommendations(layout, request.result.recommendations)
}

export async function downloadPlanPdf(request: PlanPdfRequest) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })
  const images = await loadPdfImages()
  const title =
    request.evaluationType === 'ambas'
      ? 'Plano Personalizado Semanal'
      : request.evaluationType === 'corporal'
        ? 'Plano Corporal Personalizado'
        : 'Plano Alimentar Personalizado'
  const layout: PdfLayout = {
    pdf,
    title,
    logo: images.logo,
    pageNumber: 1,
    y: 40,
  }

  pdf.setProperties({
    title: `FitPlan AI · ${title}`,
    subject: 'Plano personalizado de treino e alimentação',
    author: 'FitPlan AI',
  })
  drawHeader(pdf, title, images.logo, 1)

  if (request.evaluationType === 'ambas') {
    drawCombinedPlan(layout, request, images)
  } else {
    drawIndividualPlan(layout, request, images)
  }

  const pageCount = pdf.getNumberOfPages()
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    pdf.setPage(pageNumber)
    drawFooter(pdf, pageNumber, pageCount)
  }

  pdf.save(`fitplan-${request.evaluationType}.pdf`)
}
