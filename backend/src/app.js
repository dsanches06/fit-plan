import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import evaluationRoutes from './routes/evaluationRoutes.js'
import { errorMiddleware } from './middlewares/errorMiddleware.js'

dotenv.config()

const app = express()

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }),
)
app.use(express.json({ limit: '50kb' }))

app.get('/', (_req, res) => {
  res.json({
    status: 'OK',
    message: 'FitPlan API is running',
  })
})

app.use('/evaluations', evaluationRoutes)
app.use(errorMiddleware)

const PORT = process.env.PORT || 3000

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`FitPlan API em http://localhost:${PORT}`)
  })
}

export default app
