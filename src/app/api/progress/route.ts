import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const days = parseInt(req.nextUrl.searchParams.get('days') || '30')
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .gte('date', startDate.toISOString().split('T')[0])
    .order('date', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const today = new Date().toISOString().split('T')[0]

  // Upsert - create or update today's progress
  const { data: existing } = await supabase
    .from('progress')
    .select('*')
    .eq('date', today)
    .single()

  if (existing) {
    const { data, error } = await supabase
      .from('progress')
      .update({
        messages_sent: existing.messages_sent + (body.messages_sent || 0),
        vocab_reviewed: existing.vocab_reviewed + (body.vocab_reviewed || 0),
        vocab_correct: existing.vocab_correct + (body.vocab_correct || 0),
        minutes_studied: existing.minutes_studied + (body.minutes_studied || 0),
      })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  } else {
    const { data, error } = await supabase
      .from('progress')
      .insert({ date: today, ...body })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  }
}
