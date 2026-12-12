/**
 * @fileoverview Ponto de entrada da aplicação React.
 * Ativa o modo estrito e monta o componente raiz no DOM.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
