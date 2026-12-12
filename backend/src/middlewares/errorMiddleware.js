import { ZodError } from 'zod'

export function errorMiddleware(error, _req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Dados da avaliação inválidos.',
      details: error.issues,
    })
  }

  if (error.code === 'AI_CONFIGURATION_ERROR') {
    return res.status(503).json({
      error: 'Configuração da IA indisponível.',
    })
  }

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
