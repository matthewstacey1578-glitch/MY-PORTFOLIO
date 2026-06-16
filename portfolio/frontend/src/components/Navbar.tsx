import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, MessageCircle, ArrowUpRight } from 'lucide-react'

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { name: 'Overview', href: '/#overview' },
    { name: 'Profile', href: '/#about' },
    { name: 'Expertise', href: '/#stack' },
    { name: 'Work', href: '/#projects' },
    { name: 'Connect', href: '/#contact' },
  ]

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#030817]/85 backdrop-blur-xl border-b border-white/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/matthew-stacey-logo.svg"
              alt="Matthew Stacey"
              className="h-12 w-auto max-w-[210px] sm:max-w-[250px]"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                {link.name}
              </a>
            ))}
            <Link
              to="/chat"
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all ${
                location.pathname === '/chat'
                  ? 'bg-primary-500 text-white'
                  : 'bg-primary-500 text-white hover:bg-primary-400 shadow-[0_0_30px_rgba(36,153,178,0.18)]'
              }`}
            >
              <MessageCircle size={16} />
              <span>Ask Matt's Bot</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-slate-300 hover:text-white"
            aria-label="Toggle navigation"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#071023]/95 border-t border-white/10 backdrop-blur-xl">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="block text-sm font-medium text-slate-300 hover:text-primary-300 py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <Link
              to="/chat"
              className="flex items-center space-x-2 px-4 py-2 rounded-full bg-primary-500 text-white text-sm font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <MessageCircle size={16} />
              <span>Matt's Bot</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
