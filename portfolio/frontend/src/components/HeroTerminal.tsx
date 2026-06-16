import { FormEvent, useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, Terminal } from 'lucide-react'
import axios from 'axios'

interface TerminalEntry {
  id: string
  type: 'command' | 'response' | 'system'
  content: string
}

const initialEntries: TerminalEntry[] = [
  {
    id: 'boot',
    type: 'system',
    content: 'ETHICAL_AI_SHELL initialized\nsecure portfolio context loaded',
  },
  {
    id: 'hint',
    type: 'response',
    content: "Hello! I'm Matthew's virtual assistant. Ask about his work, or submit an idea with: Save this idea for [person]: [details].",
  },
]

const HeroTerminal = () => {
  const [entries, setEntries] = useState<TerminalEntry[]>(initialEntries)
  const [command, setCommand] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [engineSource, setEngineSource] = useState('local')
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    outputRef.current?.scrollTo({
      top: outputRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [entries, isLoading])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const question = command.trim()
    if (!question || isLoading) return

    if (question.toLowerCase() === 'clear') {
      setEntries([])
      setCommand('')
      return
    }

    const history = entries
      .filter((entry) => entry.type !== 'system')
      .map((entry) => ({
        role: entry.type === 'command' ? 'user' : 'assistant',
        content: entry.content,
      }))

    setEntries((current) => [
      ...current,
      { id: crypto.randomUUID(), type: 'command', content: question },
    ])
    setCommand('')
    setIsLoading(true)

    try {
      const response = await axios.post('/api/chat/', {
        message: question,
        history,
      })
      setEngineSource(response.data.source || 'local')

      setEntries((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          type: 'response',
          content: response.data.response || 'No response returned.',
        },
      ])
    } catch {
      setEntries((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          type: 'system',
          content: 'Connection unavailable. Start the Django server on port 8000 and try again.',
        },
      ])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  return (
    <div
      className="terminal-window relative overflow-hidden rounded-2xl border border-primary-500/35 bg-[#020713]/90 shadow-[0_28px_100px_rgba(0,0,0,0.42),0_0_50px_rgba(36,153,178,0.07)] backdrop-blur-sm"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center justify-between border-b border-primary-500/15 bg-primary-500/[0.035] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-primary-500/70">
          <Terminal size={11} />
          ethical_ai_shell
        </div>
        <div className="flex items-center gap-3 text-slate-700">
          <Minus size={12} />
          <Maximize2 size={10} />
        </div>
      </div>

      <div ref={outputRef} className="terminal-scroll h-[330px] overflow-y-auto p-5 font-mono text-xs leading-6 sm:h-[360px] sm:p-6">
        <div className="space-y-4">
          {entries.map((entry) => (
            <div key={entry.id}>
              {entry.type === 'command' && (
                <div className="flex items-start gap-2 text-slate-200">
                  <span className="shrink-0 text-primary-400">matthew/gpt</span>
                  <span className="break-words">{entry.content}</span>
                </div>
              )}
              {entry.type === 'response' && (
                <div className="whitespace-pre-wrap text-slate-300">{entry.content}</div>
              )}
              {entry.type === 'system' && (
                <div className="whitespace-pre-wrap text-primary-500/70">
                  {entry.content.split('\n').map((line) => (
                    <div key={line}>&gt; {line}</div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-primary-400">
              <span>processing</span>
              <span className="terminal-typing">...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex items-center gap-2">
          <span className="shrink-0 text-primary-400">matthew/gpt</span>
          <input
            ref={inputRef}
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            disabled={isLoading}
            autoComplete="off"
            spellCheck={false}
            aria-label="Ask Matt's AI assistant"
            placeholder="Type command..."
            className="min-w-0 flex-1 bg-transparent text-slate-200 caret-primary-300 outline-none placeholder:text-slate-700 disabled:opacity-50"
          />
          <span className="terminal-cursor h-4 w-1.5 bg-primary-300" />
        </form>
      </div>

      <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.02] px-5 py-2.5 font-mono text-[9px] text-slate-700">
        <span>ENGINE: {engineSource.toUpperCase()}</span>
        <span>type &quot;clear&quot; to reset</span>
      </div>
    </div>
  )
}

export default HeroTerminal
