import { ArrowDownRight, Bot, Github, Linkedin, Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HeroTerminal from './HeroTerminal'

const socialLinks = [
  { label: 'Email', href: 'mailto:matthewstacey1578@gmail.com', icon: Mail },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/matthew-undefined-2a3261412/', icon: Linkedin },
  {
    label: 'GitHub',
    href: 'https://github.com/matthewstacey1578-glitch',
    icon: Github,
  },
]

const Hero = () => (
  <section id="overview" className="relative flex min-h-screen items-center pb-16 pt-28 sm:pt-32">
    <div className="section-shell w-full">
      <div className="grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] xl:gap-24">
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75 }}
          className="max-w-2xl"
        >
          <div className="flex items-center gap-5">
            <img
              src="/matthew-stacey-mark.svg"
              alt=""
              className="h-20 w-20 rounded-full shadow-[0_0_35px_rgba(36,153,178,0.2)] sm:h-24 sm:w-24"
            />
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={social.label}
                  className="text-slate-500 transition hover:-translate-y-0.5 hover:text-primary-300"
                >
                  <social.icon size={22} />
                </a>
              ))}
            </div>
          </div>

          <p className="mt-8 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-primary-400">
            Software engineer / AI systems
          </p>
          <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-none tracking-[-0.045em] text-white sm:text-6xl xl:text-[4.8rem]">
            Matthew Stacey
          </h1>

          <p className="mt-6 text-base font-light text-slate-300 sm:text-xl">
            full stack developer <span className="text-primary-500">|</span> backend engineer{' '}
            <span className="text-primary-500">|</span> systems builder
          </p>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
            Pioneering <strong className="font-semibold text-white">Ethical Artificial Intelligence</strong>{' '}
            and <strong className="font-semibold text-white">Sustainable Technology</strong> for
            Africa and beyond.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#projects"
              className="group inline-flex items-center gap-3 rounded-full bg-primary-500 px-7 py-3.5 text-sm font-bold text-white shadow-[0_0_35px_rgba(36,153,178,0.28)] transition hover:bg-primary-400"
            >
              Explore impact
              <ArrowDownRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <Link
              to="/chat"
              className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#071023]/70 px-7 py-3.5 text-sm font-bold text-slate-200 backdrop-blur-sm transition hover:border-primary-400/40 hover:text-white"
            >
              <MessageCircle size={17} />
              Open full chat
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative mx-auto w-full max-w-2xl"
        >
          <div className="absolute -inset-16 rounded-full bg-primary-500/[0.06] blur-[110px]" />
          <div className="relative mb-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-primary-500/35" />
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-primary-400">
              <Bot size={13} />
              Matt&apos;s bot intelligent assistant
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-primary-500/35 to-transparent" />
          </div>
          <HeroTerminal />
        </motion.div>
      </div>
    </div>
  </section>
)

export default Hero
