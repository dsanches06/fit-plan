import { Outlet } from 'react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'

function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <Header />
      <main className="mx-auto flex w-[calc(100%_-_2rem)] max-w-[1160px] flex-1 flex-col py-3 sm:w-[calc(100%_-_3rem)]">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
