import { FormEvent, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Bot, Send, Sparkles, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import axios from 'axios'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const quickQuestions = [
  "What is Matthew's tech stack?",
  'Tell me about his experience',
  'Which systems has he built?',
  'How can we collaborate?',
  'Save this idea for Matthew: build...',
]

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi, I'm Matt's Bot. Ask about Matthew's work, or submit an idea using: Save this idea for [person]: [details].",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((current) => [...current, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await axios.post('/api/chat/', {
        message: userMessage.content,
        history: messages.map(({ role, content }) => ({ role, content })),
      })

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: response.data.response || 'I could not find an answer to that. Try asking about Matthew\'s projects or experience.',
          timestamp: new Date(),
        },
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'The assistant is temporarily unavailable. You can reach Matthew at matthewstacey1578@gmail.com.',
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen pt-20">
      <div className="border-b border-white/5 bg-[#030817]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-slate-400 transition hover:border-primary-400/30 hover:text-white">
            <ArrowLeft size={18} />
          </Link>
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-500/10 text-primary-300">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-white">Matt&apos;s Bot</h1>
            <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Portfolio assistant
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-4xl flex-col px-5 py-8 sm:px-8">
        <div className="flex-1 space-y-6">
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index === 0 ? 0.1 : 0 }}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-500/10 text-primary-300">
                  <Bot size={16} />
                </div>
              )}
              <div className={`max-w-[82%] rounded-2xl px-5 py-4 text-sm leading-7 ${
                message.role === 'user'
                  ? 'rounded-br-sm bg-primary-500 text-white'
                  : 'panel rounded-bl-sm text-slate-300'
              }`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
                <span className={`mt-2 block text-[10px] ${message.role === 'user' ? 'text-primary-100' : 'text-slate-600'}`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {message.role === 'user' && (
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/5 text-slate-300">
                  <User size={16} />
                </div>
              )}
            </motion.div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-500/10 text-primary-300"><Bot size={16} /></div>
              <div className="panel flex gap-1.5 rounded-2xl rounded-bl-sm p-5">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-400" style={{ animationDelay: `${dot * 150}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="mt-10">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
              <Sparkles size={13} className="text-primary-500" /> Suggested questions
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {quickQuestions.map((question) => (
                <button key={question} onClick={() => setInput(question)} className="rounded-full border border-white/10 bg-white/[0.025] px-4 py-2 text-xs text-slate-400 transition hover:border-primary-400/30 hover:text-white">
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="panel sticky bottom-4 mt-8 flex items-center gap-3 rounded-2xl p-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about Matthew's work..."
            className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600"
          />
          <button type="submit" disabled={!input.trim() || isLoading} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-500 text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-40">
            <Send size={17} />
          </button>
        </form>
      </div>
    </div>
  )
}

export default Chat
