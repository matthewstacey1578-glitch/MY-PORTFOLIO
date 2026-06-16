import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
const projects = [
  {
    index: '01',
    title: 'Enterprise API Gateway',
    description: 'A high-throughput gateway for authentication, rate limiting, routing, and service-level visibility across a distributed platform.',
    technologies: ['Node.js', 'TypeScript', 'Redis', 'Kubernetes'],
    category: 'Platform engineering',
  },
  {
    index: '02',
    title: 'Real-time Analytics Platform',
    description: 'An event-driven analytics pipeline translating live operational data into responsive dashboards and business intelligence.',
    technologies: ['Python', 'Go', 'Kafka', 'PostgreSQL'],
    category: 'Data infrastructure',
  },
  {
    index: '03',
    title: 'Distributed Task Scheduler',
    description: 'A fault-tolerant scheduling system coordinating thousands of concurrent jobs across elastic worker pools.',
    technologies: ['Java', 'Redis', 'RabbitMQ', 'AWS'],
    category: 'Distributed systems',
  },
  {
    index: '04',
    title: 'Microservices Framework',
    description: 'A shared service foundation that standardizes communication, observability, deployment, and operational conventions.',
    technologies: ['TypeScript', 'gRPC', 'Prometheus', 'Jaeger'],
    category: 'Developer experience',
  },
]

const Projects = () => {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="projects" className="relative py-28 sm:py-36" ref={ref}>
      <div className="section-shell">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">Selected work / Systems</p>
            <h2 className="section-title">Engineering measured by outcomes.</h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-slate-500">
            A selection of production platforms built around throughput, resilience, and
            maintainable developer workflows.
          </p>
        </div>

        <div className="mt-16 space-y-5">
          {projects.map((project, index) => (
            <motion.article
              key={project.title}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="panel group grid gap-6 rounded-3xl p-7 transition duration-300 hover:border-primary-400/30 sm:p-9 lg:grid-cols-[0.08fr_1fr] lg:items-start"
            >
              <span className="font-mono text-xs text-primary-500">{project.index}</span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{project.category}</p>
                <h3 className="mt-3 text-2xl font-semibold text-white transition group-hover:text-primary-200 sm:text-3xl">{project.title}</h3>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500">{project.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.technologies.map((technology) => (
                    <span key={technology} className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-400">
                      {technology}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Projects
