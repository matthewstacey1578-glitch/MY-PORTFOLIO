import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import ConstellationBackground from './ConstellationBackground'

const Layout = () => {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#030817]">
      <ConstellationBackground />
      <Navbar />
      <main className="relative z-10 flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout
