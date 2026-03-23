export type Database = {
  public: {
    Tables: {
      conversations: {
        Row: {
          id: string
          title: string
          mode: 'chat' | 'tutor'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title?: string
          mode: 'chat' | 'tutor'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          mode?: 'chat' | 'tutor'
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          role: 'user' | 'assistant'
          content: string
          japanese_text: string | null
          english_explanation: string | null
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          role: 'user' | 'assistant'
          content: string
          japanese_text?: string | null
          english_explanation?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          role?: 'user' | 'assistant'
          content?: string
          japanese_text?: string | null
          english_explanation?: string | null
          created_at?: string
        }
      }
      vocab: {
        Row: {
          id: string
          japanese: string
          reading: string
          english: string
          example_sentence: string | null
          level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
          times_reviewed: number
          times_correct: number
          last_reviewed: string | null
          created_at: string
        }
        Insert: {
          id?: string
          japanese: string
          reading: string
          english: string
          example_sentence?: string | null
          level?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
          times_reviewed?: number
          times_correct?: number
          last_reviewed?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          japanese?: string
          reading?: string
          english?: string
          example_sentence?: string | null
          level?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
          times_reviewed?: number
          times_correct?: number
          last_reviewed?: string | null
          created_at?: string
        }
      }
      progress: {
        Row: {
          id: string
          date: string
          messages_sent: number
          vocab_reviewed: number
          vocab_correct: number
          minutes_studied: number
          created_at: string
        }
        Insert: {
          id?: string
          date: string
          messages_sent?: number
          vocab_reviewed?: number
          vocab_correct?: number
          minutes_studied?: number
          created_at?: string
        }
        Update: {
          id?: string
          date?: string
          messages_sent?: number
          vocab_reviewed?: number
          vocab_correct?: number
          minutes_studied?: number
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
