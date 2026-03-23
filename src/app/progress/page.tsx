'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, MessageCircle, BookOpen, Clock, Target } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { format, subDays, eachDayOfInterval } from 'date-fns'

type ProgressData = {
  id: string
  date: string
  messages_sent: number
  vocab_reviewed: number
  vocab_correct: number
  minutes_studied: number
}

export default function ProgressPage() {
  const [progress, setProgress] = useState<ProgressData[]>([])
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(30)

  useEffect(() => {
    fetchProgress()
  }, [days])

  const fetchProgress = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/progress?days=${days}`)
      const data = await res.json()
      setProgress(data)
    } catch {
      console.error('Failed to fetch progress')
    } finally {
      setLoading(false)
    }
  }

  // Fill in missing days with zeros
  const chartData = (() => {
    const end = new Date()
    const start = subDays(end, days)
    const allDays = eachDayOfInterval({ start, end })
    const progressMap = new Map(progress.map((p) => [p.date, p]))

    return allDays.map((day) => {
      const dateStr = format(day, 'yyyy-MM-dd')
      const data = progressMap.get(dateStr)
      return {
        date: format(day, 'MMM d'),
        messages: data?.messages_sent || 0,
        vocabReviewed: data?.vocab_reviewed || 0,
        vocabCorrect: data?.vocab_correct || 0,
        minutes: data?.minutes_studied || 0,
      }
    })
  })()

  const totals = {
    messages: progress.reduce((sum, p) => sum + p.messages_sent, 0),
    vocabReviewed: progress.reduce((sum, p) => sum + p.vocab_reviewed, 0),
    vocabCorrect: progress.reduce((sum, p) => sum + p.vocab_correct, 0),
    minutes: progress.reduce((sum, p) => sum + p.minutes_studied, 0),
  }

  const overallAccuracy =
    totals.vocabReviewed > 0
      ? Math.round((totals.vocabCorrect / totals.vocabReviewed) * 100)
      : 0

  const activeDays = progress.filter(
    (p) => p.messages_sent > 0 || p.vocab_reviewed > 0
  ).length

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-auto">
      <div className="border-b px-4 py-3">
        <h1 className="text-lg font-bold">Progress</h1>
        <div className="mt-2 flex gap-2">
          {[7, 30, 90].map((d) => (
            <Button
              key={d}
              variant={days === d ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDays(d)}
            >
              {d}d
            </Button>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {/* Stats cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span className="text-xs">Messages</span>
            </div>
            <p className="mt-1 text-2xl font-bold">{totals.messages}</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span className="text-xs">Words Reviewed</span>
            </div>
            <p className="mt-1 text-2xl font-bold">{totals.vocabReviewed}</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4" />
              <span className="text-xs">Accuracy</span>
            </div>
            <p className="mt-1 text-2xl font-bold">{overallAccuracy}%</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-xs">Active Days</span>
            </div>
            <p className="mt-1 text-2xl font-bold">
              {activeDays}
              <span className="text-sm font-normal text-muted-foreground">/{days}</span>
            </p>
          </Card>
        </div>

        {/* Activity chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Daily Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fontSize: 10 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis className="text-xs" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="messages"
                    stackId="1"
                    stroke="hsl(var(--chart-1))"
                    fill="hsl(var(--chart-1))"
                    fillOpacity={0.6}
                    name="Messages"
                  />
                  <Area
                    type="monotone"
                    dataKey="vocabReviewed"
                    stackId="1"
                    stroke="hsl(var(--chart-2))"
                    fill="hsl(var(--chart-2))"
                    fillOpacity={0.6}
                    name="Vocab Reviewed"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Vocab accuracy chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Vocab Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.filter((d) => d.vocabReviewed > 0)}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fontSize: 10 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis className="text-xs" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="vocabCorrect"
                    fill="hsl(var(--chart-1))"
                    name="Correct"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="vocabReviewed"
                    fill="hsl(var(--chart-2))"
                    name="Reviewed"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {progress.length === 0 && (
          <div className="py-8 text-center">
            <div className="mb-4 text-6xl">📊</div>
            <h2 className="text-xl font-semibold">No progress data yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Start chatting or reviewing vocab to track your progress.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
