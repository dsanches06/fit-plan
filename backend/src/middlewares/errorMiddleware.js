/**
 * @fileoverview Middleware global de erros da API.
 * Traduz erros de validação e de IA em respostas HTTP consistentes.
 */

import { ZodError } from 'zod'

export function errorMiddleware(error, _req, res, _next) {
  // Converte cada tipo de erro numa resposta HTTP segura.
  // Erros de entrada são apresentados como validação inválida.
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Dados da avaliação inválidos.',
      details: error.issues,
    })
  }

  // Chaves ou modelos ausentes impedem o funcionamento da IA.
  if (error.code === 'AI_CONFIGURATION_ERROR') {
    return res.status(503).json({
      error: 'Configuração da IA indisponível.',
    })
  }

  // Falhas no SDK são ocultadas ao frontend com uma mensagem segura.
  if (error.code === 'AI_PROVIDER_ERROR') {
    console.error(error)
    return res.status(502).json({
      error: 'Não foi possível gerar o plano neste momento.',
    })
  }

  console.error(error)
  return res.status(500).json({
    error: 'Erro interno ao gerar a avaliação.',
  })
}
