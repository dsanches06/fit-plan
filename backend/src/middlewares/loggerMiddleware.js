/**
 * @fileoverview Middleware de logging das requisições HTTP.
 * Regista o método e o URL recebidos pela API.
 */

export default function logger(req, _res, next) {
  // Regista o pedido antes de o encaminhar para a rota.
  console.log(`${req.method} ${req.url}`)
  next()
}
