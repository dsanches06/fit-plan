import { Router } from 'express'
import { createEvaluation } from '../controllers/evaluationController.js'

const router = Router()

router.post('/', createEvaluation)

export default router
