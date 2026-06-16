import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { Braces, CloudCog, Database, Network, Server, Waypoints } from 'lucide-react'

const capabilities = [
  { icon: Server, title: 'Backend engineering', items: ['Node.js', 'TypeScript', 'Python', 'Java', 'Go'] },
  { icon: Network, title: 'System architecture', items: ['Microservices', 'Event-driven', 'REST', 'gRPC', 'GraphQL'] },
  { icon: Database, title: 'Data systems', items: ['PostgreSQL', 'Redis', 'MongoDB', 'Kafka', 'Data modeling'] },
  { icon: CloudCog, title: 'Cloud & delivery', items: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Observability'] },
  { icon: Braces, title: 'Product interface', items: ['React', 'TypeScript', 'Tailwind', 'Motion', 'Accessibility'] },
  { icon: Waypoints, title: 'Engineering practice', items: ['Testing', 'Security', 'Performance', 'Mentoring', 'Documentation'] },
]

const TechStack = () => {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="stack" className="relative py-28 sm:py-36" ref={ref}>
      <div className="section-shell">
        <div className="max-w-3xl">
          <p className="eyebrow">Expertise / Toolkit</p>
          <h2 className="section-title">Full-stack perspective. Backend depth.</h2>
          <p className="section-copy">
            A practical toolkit selected around the problem, with an emphasis on dependable
            services, clear interfaces, and production visibility.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((capability, index) => (
            <motion.article
              key={capability.title}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className="panel group rounded-3xl p-7 transition duration-300 hover:-translate-y-1 hover:border-primary-400/30"
            >
              <capability.icon size={25} className="text-primary-400" />
              <h3 className="mt-7 text-xl font-semibold text-white">{capability.title}</h3>
              <div className="mt-6 flex flex-wrap gap-2">
                {capability.items.map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5 text-xs text-slate-400">
                    {item}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TechStack
