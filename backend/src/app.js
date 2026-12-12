/**
 * @fileoverview Aplicação Express principal do FitPlan.
 * Configura middleware, rotas da avaliação e tratamento global de erros.
 */

import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { evaluationRoutes } from './routes/index.js'
import { errorMiddleware, logger } from './middlewares/index.js'

dotenv.config()

const app = express()

// CORS permite chamadas do frontend em desenvolvimento e produção.
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }),
)
app.use(express.json({ limit: '50kb' }))
app.use(logger)

/* Health check */
// Responde ao estado da API sem aceder à base de dados.
app.get('/', (_req, res) => {
  res.json({
    status: 'OK',
    message: 'FitPlan API is running',
  })
})

/* Rotas */
app.use('/evaluations', evaluationRoutes)
app.use(errorMiddleware)

const PORT = process.env.PORT || 3000

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  // Inicia o servidor apenas fora do ambiente de testes.
  app.listen(PORT, () => {
    console.log(`FitPlan API em http://localhost:${PORT}`)
  })
}

export default app
