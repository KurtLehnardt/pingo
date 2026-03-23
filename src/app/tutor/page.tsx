'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Send, Loader2, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const LESSON_STARTERS = [
  { label: 'Greetings', prompt: 'Teach me common Japanese greetings for different times of day.' },
  { label: 'Self Introduction', prompt: 'Help me learn how to introduce myself in Japanese (jikoshoukai).' },
  { label: 'Numbers', prompt: 'Teach me Japanese numbers 1-20 and how to count things.' },
  { label: 'Restaurant', prompt: 'Teach me useful phrases for ordering food at a Japanese restaurant.' },
  { label: 'Directions', prompt: 'Teach me how to ask for and understand directions in Japanese.' },
  { label: 'Daily Routine', prompt: 'Teach me vocabulary and phrases for describing my daily routine in Japanese.' },
]

export default function TutorPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [currentLesson, setCurrentLesson] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startNewConversation = async () => {
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'tutor', title: currentLesson || 'Tutor Session' }),
      })
      const data = await res.json()
      setConversationId(data.id)
      return data.id
    } catch {
      return null
    }
  }

  const sendMessage = async (content?: string) => {
    const text = content || input.trim()
    if (!text || isLoading) return

    const userMessage: Message = { role: 'user', content: text }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      let convId = conversationId
      if (!convId) {
        convId = await startNewConversation()
        if (!convId) throw new Error('Failed to create conversation')
      }

      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: convId, role: 'user', content: text }),
      })

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          mode: 'tutor',
        }),
      })

      const data = await res.json()
      const assistantMessage: Message = { role: 'assistant', content: data.message }

      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: convId, role: 'assistant', content: data.message }),
      })

      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages_sent: 1, minutes_studied: 2 }),
      })

      setMessages([...newMessages, assistantMessage])
    } catch {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
      ])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const startLesson = (lesson: typeof LESSON_STARTERS[0]) => {
    setMessages([])
    setConversationId(null)
    setCurrentLesson(lesson.label)
    sendMessage(lesson.prompt)
  }

  const handleNewSession = () => {
    setMessages([])
    setConversationId(null)
    setCurrentLesson(null)
    setInput('')
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Tutor Mode
          </h1>
          <p className="text-xs text-muted-foreground">
            {currentLesson ? `Lesson: ${currentLesson}` : 'Structured Japanese lessons'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleNewSession}>
          New Lesson
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="mx-auto max-w-2xl space-y-4 py-4">
          {messages.length === 0 && (
            <div className="space-y-6 py-8">
              <div className="text-center">
                <div className="mb-4 text-6xl">📚</div>
                <h2 className="text-xl font-semibold">Choose a Lesson</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pick a topic to start a structured lesson, or type your own request.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {LESSON_STARTERS.map((lesson) => (
                  <Card
                    key={lesson.label}
                    className="cursor-pointer p-4 transition-colors hover:bg-muted"
                    onClick={() => startLesson(lesson)}
                  >
                    <p className="font-medium text-sm">{lesson.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {lesson.prompt}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, i) => (
            <div
              key={i}
              className={cn(
                'flex',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <Card
                className={cn(
                  'max-w-[85%] px-4 py-3',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>
              </Card>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <Card className="bg-muted px-4 py-3">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </Card>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="border-t px-4 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
          className="mx-auto flex max-w-2xl gap-2"
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or practice..."
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
