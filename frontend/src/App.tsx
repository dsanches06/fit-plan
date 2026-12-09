import { BrowserRouter, Route, Routes } from 'react-router'
import MainLayout from './layouts/MainLayout'
import InicioPage from './pages/InicioPage'
import QuestionnairePage from './pages/QuestionnairePage'
import SobrePage from './pages/SobrePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<InicioPage />} />
          <Route path="questionario" element={<QuestionnairePage />} />
          <Route path="sobre" element={<SobrePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
