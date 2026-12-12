/**
 * @fileoverview Layout comum das páginas.
 * Integra cabeçalho, conteúdo da rota, rodapé e navegação mobile.
 */

import { Outlet } from 'react-router'
import BottomNavigation from '../components/BottomNavigation'
import Footer from '../components/Footer'
import Header from '../components/Header'

function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <Header />
      <main className="mx-auto flex w-[calc(100%_-_2rem)] max-w-[1160px] flex-1 flex-col pt-3 pb-20 sm:w-[calc(100%_-_3rem)] sm:pb-3">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  )
}

export default MainLayout
