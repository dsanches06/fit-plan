/**
 * @fileoverview Configuração das rotas principais do FitPlan.
 * Todas as páginas partilham o layout comum com cabeçalho e navegação.
 */

import { BrowserRouter, Route, Routes } from 'react-router'
import MainLayout from './layouts/MainLayout'
import { AboutPage, EvaluationPage, HomePage } from './pages'

function App() {
  // Configura o router e o layout de todas as páginas.
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="questionario" element={<EvaluationPage />} />
          <Route path="sobre" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
