const Footer = () => (
  <footer className="relative z-10 border-t border-white/5 bg-[#020611]/70">
    <div className="section-shell flex flex-col gap-5 py-8 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-display font-bold uppercase tracking-[0.18em] text-slate-400">
        Matthew <span className="text-primary-500">Stacey</span>
      </p>
      <p>Software engineering, ethical AI, and systems built for lasting impact.</p>
      <p>&copy; {new Date().getFullYear()} Matthew Stacey</p>
    </div>
  </footer>
)

export default Footer
