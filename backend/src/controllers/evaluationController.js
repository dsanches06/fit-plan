/**
 * @fileoverview Controller HTTP da avaliação.
 * Encaminha o pedido ao serviço e devolve o resultado ao frontend.
 */

import { evaluate } from '../services/evaluationService.js'

export async function createEvaluation(req, res, next) {
  try {
    const result = await evaluate(req.body)
    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}
