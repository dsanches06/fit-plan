import { Outlet } from 'react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'

function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <Header />
      <main className="w-full flex-1 px-6 py-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
