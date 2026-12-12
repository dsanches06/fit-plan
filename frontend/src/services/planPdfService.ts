/**
 * @fileoverview Geração e download do plano FitPlan em PDF.
 * Produz uma página por tipo de plano, sem apresentar identificadores.
 */

import { jsPDF } from "jspdf";
import {
  formatAnswer,
  formatCalories,
  formatGoal,
  formatPlanType,
  formatYesNo,
  PLAN_PDF_BORDER,
  PLAN_PDF_CONTENT_WIDTH,
  PLAN_PDF_DARK,
  PLAN_PDF_FOOD_PREFERENCE_LABELS,
  PLAN_PDF_FREQUENCY_LABELS,
  PLAN_PDF_GYM_FREQUENCY_LABELS,
  PLAN_PDF_LIGHT,
  PLAN_PDF_MARGIN,
  PLAN_PDF_MUTED,
  PLAN_PDF_PAGE_HEIGHT,
  PLAN_PDF_PAGE_WIDTH,
  PLAN_PDF_PRIMARY,
  PLAN_PDF_SEX_LABELS,
  PLAN_PDF_TRAINING_TYPE_LABELS,
} from "../utils";
import type {
  Answers,
  EvaluationResult,
  EvaluationType,
} from "../types";

type PlanPdfRequest = {
  answers: Answers;
  evaluationType: EvaluationType;
  result: EvaluationResult;
};

type PlanPage = {
  title: string;
  entries: string[];
  kind: "corporal" | "alimentar";
};

const PAGE_WIDTH = PLAN_PDF_PAGE_WIDTH;
const PAGE_HEIGHT = PLAN_PDF_PAGE_HEIGHT;
const MARGIN = PLAN_PDF_MARGIN;
const CONTENT_WIDTH = PLAN_PDF_CONTENT_WIDTH;
const PRIMARY = PLAN_PDF_PRIMARY;
const DARK = PLAN_PDF_DARK;
const MUTED = PLAN_PDF_MUTED;
const LIGHT = PLAN_PDF_LIGHT;
const BORDER = PLAN_PDF_BORDER;
const sexLabels = PLAN_PDF_SEX_LABELS;
const frequencyLabels = PLAN_PDF_FREQUENCY_LABELS;
const gymFrequencyLabels = PLAN_PDF_GYM_FREQUENCY_LABELS;
const trainingTypeLabels = PLAN_PDF_TRAINING_TYPE_LABELS;
const foodPreferenceLabels = PLAN_PDF_FOOD_PREFERENCE_LABELS;

function drawHeader(pdf: jsPDF, title: string, pageNumber: number) {
  // Desenha o cabeçalho comum de cada página.
  pdf.setFillColor(...PRIMARY);
  pdf.roundedRect(MARGIN, 10, CONTENT_WIDTH, 27, 4, 4, "F");

  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text("FitPlan AI", MARGIN + 7, 22);

  pdf.setFontSize(11);
  pdf.text(title, MARGIN + 7, 31);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.text(
    `Plano personalizado · Página ${pageNumber}`,
    PAGE_WIDTH - MARGIN - 7,
    22,
    { align: "right" },
  );
}

function drawMetricCard(
  pdf: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
) {
  // Desenha um cartão pequeno para uma métrica do plano.
  pdf.setFillColor(...LIGHT);
  pdf.setDrawColor(...BORDER);
  pdf.roundedRect(x, y, width, 15, 2, 2, "FD");

  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.text(label, x + 3, y + 5);

  pdf.setTextColor(...DARK);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.text(value, x + 3, y + 11);
}

function drawSummary(pdf: jsPDF, request: PlanPdfRequest, startY: number) {
  // Apresenta tipo, objetivo, IMC, calorias e perfil.
  const { answers, evaluationType, result } = request;
  const { metrics } = result;
  const cardGap = 3;
  const cardWidth = (CONTENT_WIDTH - cardGap * 3) / 4;

  drawMetricCard(
    pdf,
    "Tipo de plano",
    formatPlanType(evaluationType),
    MARGIN,
    startY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "Objetivo",
    formatGoal(answers.goal),
    MARGIN + cardWidth + cardGap,
    startY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "IMC",
    `${metrics.bmi.toFixed(1)} · ${metrics.bmiStatus}`,
    MARGIN + (cardWidth + cardGap) * 2,
    startY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "Calorias alvo",
    formatCalories(metrics.targetCalories),
    MARGIN + (cardWidth + cardGap) * 3,
    startY,
    cardWidth,
  );

  const secondRowY = startY + 18;
  drawMetricCard(
    pdf,
    "BMR",
    formatCalories(metrics.bmr),
    MARGIN,
    secondRowY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "Manutenção",
    formatCalories(metrics.maintenanceCalories),
    MARGIN + cardWidth + cardGap,
    secondRowY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "Fator atividade",
    metrics.activityFactor.toFixed(2),
    MARGIN + (cardWidth + cardGap) * 2,
    secondRowY,
    cardWidth,
  );
  drawMetricCard(
    pdf,
    "Perfil",
    metrics.isSenior ? "Sénior" : "Adulto",
    MARGIN + (cardWidth + cardGap) * 3,
    secondRowY,
    cardWidth,
  );
}

function drawInfoCell(
  pdf: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  // Desenha uma célula de informação do utilizador.
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(...BORDER);
  pdf.rect(x, y, width, height, "FD");

  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(6.5);
  pdf.text(label, x + 2, y + 3);

  pdf.setTextColor(...DARK);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  const lines = pdf.splitTextToSize(value, width - 4);
  pdf.text(lines, x + 2, y + 6.5);
}

function drawUserInfo(pdf: jsPDF, answers: Answers, startY: number) {
  // Organiza os dados enviados pelo utilizador em duas colunas.
  const columnGap = 2;
  const columnWidth = (CONTENT_WIDTH - columnGap) / 2;
  const rows = [
    [
      "Idade",
      `${answers.age} anos`,
      "Sexo",
      formatAnswer(answers.sex, sexLabels),
    ],
    ["Altura", `${answers.height} cm`, "Peso atual", `${answers.weight} kg`],
    [
      "Atividade física",
      formatYesNo(answers.practicesSport),
      "Frequência semanal",
      formatAnswer(answers.weeklyFrequency, frequencyLabels),
    ],
    [
      "Ginásio",
      formatAnswer(answers.gymFrequency, gymFrequencyLabels),
      "Tipo de atividade",
      formatAnswer(answers.trainingType, trainingTypeLabels),
    ],
    [
      "Condições",
      answers.healthConditions.join(", ") || "Nenhuma",
      "Suplementos",
      formatYesNo(answers.usesSupplements),
    ],
    [
      "Objetivo",
      formatGoal(answers.goal),
      "Detalhes",
      answers.goalDetails.trim() || "Não informado",
    ],
    [
      "Preferências",
      answers.foodPreference
        .map((value) => formatAnswer(value, foodPreferenceLabels))
        .join(", ") || "Não informado",
      "Tipo de perfil",
      answers.age && Number(answers.age) > 65 ? "Sénior" : "Adulto",
    ],
  ];

  let y = startY;

  rows.forEach((row, index) => {
    const rowHeight = index === 5 ? 22 : 9;
    drawInfoCell(pdf, row[0], row[1], MARGIN, y, columnWidth, rowHeight);
    drawInfoCell(
      pdf,
      row[2],
      row[3],
      MARGIN + columnWidth + columnGap,
      y,
      columnWidth,
      rowHeight,
    );
    y += rowHeight;
  });
}

function drawSectionTitle(pdf: jsPDF, title: string, y: number) {
  // Desenha o título de uma secção do plano.
  pdf.setTextColor(...DARK);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text(title, MARGIN, y);
  pdf.setDrawColor(...PRIMARY);
  pdf.setLineWidth(0.6);
  pdf.line(MARGIN, y + 2, PAGE_WIDTH - MARGIN, y + 2);
}

function drawPlanEntries(pdf: jsPDF, entries: string[], startY: number) {
  // Desenha uma linha por dia da semana.
  const rowHeight = 14.9;

  entries.forEach((entry, index) => {
    const y = startY + index * rowHeight;
    pdf.setFillColor(index % 2 === 0 ? 255 : 248, 250, 252);
    pdf.setDrawColor(...BORDER);
    pdf.roundedRect(MARGIN, y, CONTENT_WIDTH, rowHeight - 1.5, 1.5, 1.5, "FD");

    pdf.setTextColor(...PRIMARY);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text(String(index + 1), MARGIN + 3, y + 6);

    pdf.setTextColor(...DARK);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    const lines = pdf.splitTextToSize(entry, CONTENT_WIDTH - 14);
    pdf.text(lines, MARGIN + 9, y + 5);
  });
}

function drawRecommendations(
  pdf: jsPDF,
  recommendations: string[],
  startY: number,
) {
  // Desenha as recomendações após o plano semanal.
  drawSectionTitle(pdf, "Recomendações", startY);

  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  const text = recommendations.map((item) => `• ${item}`).join("\n");
  const lines = pdf.splitTextToSize(text, CONTENT_WIDTH);
  pdf.text(lines, MARGIN, startY + 7);
}

function drawFooter(pdf: jsPDF, pageNumber: number) {
  // Desenha a informação de rodapé e o número da página.
  pdf.setTextColor(...MUTED);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.text(
    "FitPlan AI · Plano personalizado para consulta e impressão",
    MARGIN,
    PAGE_HEIGHT - 8,
  );
  pdf.text(String(pageNumber), PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 8, {
    align: "right",
  });
}

function drawPlanPage(
  pdf: jsPDF,
  request: PlanPdfRequest,
  page: PlanPage,
  pageNumber: number,
) {
  // Monta uma página completa com resumo, dados e plano.
  drawHeader(pdf, page.title, pageNumber);
  drawSummary(pdf, request, 43);
  drawUserInfo(pdf, request.answers, 80);
  drawSectionTitle(
    pdf,
    page.kind === "corporal"
      ? "Plano semanal de treino"
      : "Plano semanal alimentar",
    159,
  );
  drawPlanEntries(pdf, page.entries, 164);
  drawRecommendations(pdf, request.result.recommendations, 271);
  drawFooter(pdf, pageNumber);
}

function getPlanPages(
  evaluationType: EvaluationType,
  result: EvaluationResult,
): PlanPage[] {
  // Define uma ou duas páginas conforme o tipo escolhido.
  if (evaluationType === "corporal") {
    return [
      {
        title: "Plano Corporal Personalizado",
        entries: result.workoutPlan,
        kind: "corporal",
      },
    ];
  }

  if (evaluationType === "alimentar") {
    return [
      {
        title: "Plano Alimentar Personalizado",
        entries: result.mealPlan,
        kind: "alimentar",
      },
    ];
  }

  return [
    {
      title: "Plano Corporal Personalizado",
      entries: result.workoutPlan,
      kind: "corporal",
    },
    {
      title: "Plano Alimentar Personalizado",
      entries: result.mealPlan,
      kind: "alimentar",
    },
  ];
}

export function downloadPlanPdf(request: PlanPdfRequest) {
  // Cria o PDF A4 e inicia o download no navegador.
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  pdf.setProperties({
    title: "Plano FitPlan AI",
    subject: "Plano personalizado de treino e alimentação",
    author: "FitPlan AI",
  });

  const pages = getPlanPages(request.evaluationType, request.result);

  pages.forEach((page, index) => {
    if (index > 0) pdf.addPage();
    drawPlanPage(pdf, request, page, index + 1);
  });

  pdf.save(`fitplan-${request.evaluationType}.pdf`);
}
