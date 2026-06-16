import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { BrainCircuit, Gauge, ShieldCheck } from 'lucide-react'

const pillars = [
  {
    icon: BrainCircuit,
    number: '01',
    title: 'Intelligence with intent',
    copy: 'I approach AI as infrastructure for better decisions, built with transparency, practical safeguards, and human outcomes in mind.',
  },
  {
    icon: Gauge,
    number: '02',
    title: 'Scale without fragility',
    copy: 'From service boundaries to observability, I design production systems that remain understandable while traffic and teams grow.',
  },
  {
    icon: ShieldCheck,
    number: '03',
    title: 'Responsibility by design',
    copy: 'Security, resilience, accessibility, and sustainability belong in the architecture from day one, not in a launch checklist.',
  },
]

const About = () => {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="about" className="relative py-28 sm:py-36" ref={ref}>
      <div className="section-shell">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20"
        >
          <div>
            <p className="eyebrow">Profile / Philosophy</p>
            <h2 className="section-title">Building beyond the brief.</h2>
          </div>
          <div>
            <p className="text-xl leading-9 text-slate-300 sm:text-2xl">
              My work sits where <span className="text-white">software architecture</span>,
              applied intelligence, and long-term social value meet.
            </p>
            <p className="mt-6 max-w-3xl leading-8 text-slate-500">
              I translate complex requirements into systems people can trust and teams can
              operate. That means clear trade-offs, strong engineering fundamentals, and a
              bias toward solutions that remain useful long after launch.
            </p>
          </div>
        </motion.div>

        <div className="mt-20 grid gap-px overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 lg:grid-cols-3">
          {pillars.map((pillar, index) => (
            <motion.article
              key={pillar.title}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.15 + index * 0.1 }}
              className="group bg-[#071023]/95 p-8 sm:p-10"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-500/10 text-primary-300 transition group-hover:bg-primary-500 group-hover:text-white">
                  <pillar.icon size={22} />
                </div>
                <span className="font-mono text-xs text-slate-600">{pillar.number}</span>
              </div>
              <h3 className="mt-10 text-2xl font-semibold text-white">{pillar.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-500">{pillar.copy}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default About
