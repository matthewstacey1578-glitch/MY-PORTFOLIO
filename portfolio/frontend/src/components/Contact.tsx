import { motion, useInView } from 'framer-motion'
import { FormEvent, useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle, Github, Linkedin, Mail, Send } from 'lucide-react'
import axios from 'axios'

const Contact = () => {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setStatus('sending')
    setFeedback('')

    try {
      const response = await axios.post('/api/contact/', formData)
      setStatus('success')
      setFeedback(response.data.message)
      setFormData({ name: '', email: '', message: '' })
    } catch (error) {
      setStatus('error')
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        setFeedback(error.response.data.message)
      } else {
        setFeedback(
          'The message could not be delivered. Please email Matthew directly.'
        )
      }
    }
  }

  return (
    <section id="contact" className="relative py-28 sm:py-36" ref={ref}>
      <div className="section-shell">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="panel overflow-hidden rounded-[2rem]"
        >
          <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative overflow-hidden border-b border-white/10 p-8 sm:p-12 lg:border-b-0 lg:border-r">
              <div className="absolute -left-20 top-16 h-64 w-64 rounded-full bg-primary-500/10 blur-[90px]" />
              <div className="relative">
                <p className="eyebrow">Connect / Collaborate</p>
                <h2 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  Let&apos;s build something that matters.
                </h2>
                <p className="mt-6 text-base leading-8 text-slate-400">
                  Have a platform to scale, an AI idea to pressure-test, or a complex system
                  that needs clarity? I&apos;d like to hear about it.
                </p>

                <div className="mt-12 space-y-4">
                  <a href="mailto:matthewstacey1578@gmail.com" className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-sm text-slate-300 transition hover:border-primary-400/30">
                    <span className="flex items-center gap-3"><Mail size={18} className="text-primary-400" /> Email Matthew</span>
                    <ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a href="https://www.linkedin.com/in/matthew-undefined-2a3261412/" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-sm text-slate-300 transition hover:border-primary-400/30">
                    <span className="flex items-center gap-3"><Linkedin size={18} className="text-primary-400" /> Connect on LinkedIn</span>
                    <ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a href="https://github.com/matthewstacey1578-glitch" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-sm text-slate-300 transition hover:border-primary-400/30">
                    <span className="flex items-center gap-3"><Github size={18} className="text-primary-400" /> View GitHub Profile</span>
                    <ArrowUpRight size={17} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 sm:p-12">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-400">
                  Your name
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                    required
                    className="mt-3 w-full rounded-xl border border-white/10 bg-[#030817]/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-primary-400/50"
                    placeholder="Name"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-400">
                  Email address
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                    required
                    className="mt-3 w-full rounded-xl border border-white/10 bg-[#030817]/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-primary-400/50"
                    placeholder="you@company.com"
                  />
                </label>
              </div>
              <label className="mt-6 block text-xs font-semibold text-slate-400">
                What are you working on?
                <textarea
                  value={formData.message}
                  onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                  required
                  rows={6}
                  className="mt-3 w-full resize-none rounded-xl border border-white/10 bg-[#030817]/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-primary-400/50"
                  placeholder="A little context about the project, challenge, or opportunity..."
                />
              </label>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-primary-500 px-6 py-4 text-sm font-bold text-white transition hover:bg-primary-400 disabled:cursor-wait disabled:opacity-60"
              >
                {status === 'success' ? <CheckCircle size={18} /> : <Send size={18} />}
                {status === 'sending' ? 'Sending...' : status === 'success' ? 'Message received' : status === 'error' ? 'Try sending again' : 'Send message'}
              </button>
              {feedback && (
                <p
                  role="status"
                  className={`mt-4 text-sm leading-6 ${
                    status === 'success'
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Contact
