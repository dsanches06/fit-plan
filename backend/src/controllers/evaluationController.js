/**
 * @fileoverview Controller HTTP da avaliação.
 * Encaminha o pedido ao serviço e devolve o resultado ao frontend.
 */

import { evaluate } from '../services/index.js'

export async function createEvaluation(req, res, next) {
  // Encaminha o pedido ao serviço e entrega o resultado ao cliente.
  try {
    const result = await evaluate(req.body)
    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}
