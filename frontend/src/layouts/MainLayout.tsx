import { Outlet } from 'react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'

function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <Header />
      <main className="flex w-full flex-1 flex-col px-6 py-3">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
