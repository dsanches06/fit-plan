/**
 * @fileoverview Utilitário para ler objetos JSON devolvidos pelos modelos.
 * Também aceita respostas envolvidas em blocos de código Markdown.
 */

export function parseJsonObject(text, label) {
  // Normaliza blocos Markdown e valida o objeto JSON.
  if (!text || typeof text !== 'string') {
    throw new Error(`${label} não devolveu conteúdo JSON.`)
  }

  let cleaned = text.trim()

  // Remove o bloco ```json/``` caso o modelo o inclua.
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?/i, '')
      .replace(/```$/, '')
      .trim()
  }

  let parsed

  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error(`${label} devolveu JSON inválido.`)
  }

  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
    throw new Error(`${label} deveria devolver um objeto JSON.`)
  }

  return parsed
}
