/**
 * @fileoverview Middleware de logging das requisições HTTP.
 * Regista o método e o URL recebidos pela API.
 */

export default function logger(req, _res, next) {
  console.log(`${req.method} ${req.url}`)
  next()
}
