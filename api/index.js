/**
 * @fileoverview Handler serverless do Vercel para o Express do FitPlan.
 * Remove o prefixo /api antes de entregar o pedido à aplicação.
 */

import app from '../backend/src/app.js'

export default function handler(req, res) {
  req.url = req.url.replace(/^\/api(?=\/|$)/, '') || '/'
  return app(req, res)
}
