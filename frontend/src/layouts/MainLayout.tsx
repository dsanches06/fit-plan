/**
 * @fileoverview Layout comum das páginas.
 * Integra cabeçalho, conteúdo da rota, rodapé e navegação mobile.
 */

import { Outlet } from 'react-router'
import {
  BottomNavigation,
  Footer,
  Header,
} from '../components'

function MainLayout() {
  // Integra o layout comum à rota ativa.
  return (
    <div className="flex min-h-screen w-full flex-col bg-white pb-[68px] sm:pb-0">
      <Header />
      <main className="mx-auto flex w-[calc(100%_-_2rem)] max-w-[1160px] flex-1 flex-col pt-3 pb-3 sm:w-[calc(100%_-_3rem)] sm:pb-3">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  )
}

export default MainLayout
