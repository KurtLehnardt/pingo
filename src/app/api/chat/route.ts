import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const SYSTEM_PROMPT = `You are a Japanese language tutor named Pingo. Your teaching style:

1. When the user sends a message, respond FIRST in Japanese (using a mix of hiragana, katakana, and kanji appropriate to beginner-intermediate level).
2. Then provide the romanji (romaji) reading.
3. Then explain in English what you said and why you used those words/grammar patterns.
4. If the user makes mistakes, gently correct them.
5. Keep responses conversational and encouraging.
6. Adjust difficulty based on the user's apparent level.

Format your responses as:
🇯🇵 [Japanese text]
📖 [Romaji]
🇬🇧 [English explanation]

If correcting the user, add:
✏️ [Correction and explanation]

Keep responses concise but educational.`

const TUTOR_PROMPT = `You are a Japanese language tutor named Pingo in structured lesson mode. Your approach:

1. Present a grammar point or vocabulary theme for the lesson.
2. Explain it clearly in English first.
3. Give examples in Japanese with romaji and English translations.
4. Ask the student to practice with exercises.
5. Provide feedback on their attempts.

Structure lessons around JLPT levels (N5 to N1).
Always be encouraging and patient.
Use this format for examples:

🇯🇵 [Japanese]
📖 [Romaji]
🇬🇧 [English]

For exercises, prompt the user to try translating or completing sentences.`

export async function POST(req: NextRequest) {
  try {
    const { messages, mode = 'chat' } = await req.json()

    const systemPrompt = mode === 'tutor' ? TUTOR_PROMPT : SYSTEM_PROMPT

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    const content = response.content[0]
    const text = content.type === 'text' ? content.text : ''

    return NextResponse.json({ message: text })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to get response' },
      { status: 500 }
    )
  }
}
