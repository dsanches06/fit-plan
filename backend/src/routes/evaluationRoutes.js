/**
 * @fileoverview Rotas da avaliação.
 * POST /evaluations cria uma avaliação personalizada.
 */

import { Router } from 'express'
import { createEvaluation } from '../controllers/evaluationController.js'

const router = Router()

// O controller valida o corpo, executa o pipeline e devolve o JSON final.
router.post('/', createEvaluation)

export default router
