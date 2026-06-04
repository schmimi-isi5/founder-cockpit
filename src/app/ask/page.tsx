'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, ChevronRight, AlertCircle } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { chatConversations } from '@/data/chat-history'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/types'

const SUGGESTED_QUESTIONS = [
  'Welches Projekt hat das höchste Risiko diese Woche?',
  'Was sind meine drei wichtigsten Aufgaben für Exit-Vorbereitung?',
  'Wie entwickelt sich mein Unternehmenswert?',
  'Welche offenen Entscheidungen blockieren den meisten Fortschritt?',
]

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })

  const renderContent = (content: string) =>
    content.split('\n').map((line, i) => {
      const boldLine = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      return (
        <p
          key={i}
          className={cn('leading-relaxed', i > 0 && line !== '' && 'mt-1.5', line === '' && 'mt-2')}
          dangerouslySetInnerHTML={{ __html: boldLine }}
        />
      )
    })

  return (
    <div className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div
        className={cn(
          'h-7 w-7 rounded-full shrink-0 flex items-center justify-center text-[11px] font-semibold mt-1',
          isUser ? 'bg-accent/20 text-accent' : 'bg-muted/60 text-muted-foreground/60'
        )}
      >
        {isUser ? 'M' : <Sparkles className="h-3.5 w-3.5" />}
      </div>

      <div className={cn('max-w-[80%] space-y-2', isUser && 'items-end flex flex-col')}>
        <div
          className={cn(
            'rounded-xl px-4 py-3 text-sm',
            isUser
              ? 'bg-accent/15 text-foreground rounded-tr-sm'
              : 'bg-muted/30 text-foreground rounded-tl-sm'
          )}
        >
          {renderContent(message.content)}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {message.sources.map((source) => (
              <span
                key={source}
                className="text-[11px] text-muted-foreground/50 border border-border/30 px-2 py-0.5 rounded bg-muted/20"
              >
                {source}
              </span>
            ))}
          </div>
        )}

        {message.reasoning && (
          <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground/50 max-w-sm">
            <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
            <span>{message.reasoning}</span>
          </div>
        )}

        <span className="text-[11px] text-muted-foreground/30">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  )
}

export default function AskPage() {
  const initialMessages = chatConversations[0]?.messages ?? []
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed) return

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content:
          'Das ist eine Demo-Antwort. In der Produktionsversion würde ich hier Ihre Geschäftsdaten analysieren und eine fundierte Antwort mit Quellenangaben liefern.\n\nDie KI-Integration erfolgt in Phase 2 — dann werden Antworten direkt aus Ihren Projekten, Signalen und Finanzdaten generiert.',
        timestamp: new Date(),
        sources: ['Mock-Modus aktiv'],
      }
      setMessages((prev) => [...prev, assistantMsg])
      setIsTyping(false)
    }, 1200)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full px-8 py-8">
      <div className="mb-6">
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          Ask Your Business
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Stellen Sie Fragen zu Ihren Projekten, Signalen und strategischen Zielen.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pb-4 min-h-0">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="h-7 w-7 rounded-full bg-muted/60 flex items-center justify-center shrink-0 mt-1">
              <Sparkles className="h-3.5 w-3.5 text-muted-foreground/60" />
            </div>
            <div className="bg-muted/30 rounded-xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-pulse"
                    style={{ animationDelay: `${i * 300}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= initialMessages.length && (
        <div className="mb-4">
          <p className="text-[11px] text-muted-foreground/50 uppercase tracking-wide mb-2">
            Vorschläge
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => setInput(q)}
                className="text-left text-xs text-muted-foreground/60 border border-border/30 px-3 py-2 rounded-lg hover:border-border/60 hover:text-muted-foreground transition-colors flex items-center gap-2 group"
              >
                <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/30 group-hover:text-muted-foreground/50 transition-colors" />
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 items-end">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Fragen Sie zu Projekten, Prioritäten, Risiken oder Ihrem Unternehmenswert …"
          className="resize-none text-sm min-h-[44px] max-h-[120px] bg-muted/20 border-border/40 focus:border-border/70"
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className={cn(
            'h-11 w-11 rounded-lg flex items-center justify-center shrink-0 transition-all',
            input.trim() && !isTyping
              ? 'bg-accent text-accent-foreground hover:bg-accent/90'
              : 'bg-muted/40 text-muted-foreground/30 cursor-not-allowed'
          )}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
