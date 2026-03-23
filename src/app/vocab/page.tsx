'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Plus, Trash2, RotateCcw, Check, X, Loader2 } from 'lucide-react'

type VocabItem = {
  id: string
  japanese: string
  reading: string
  english: string
  example_sentence: string | null
  level: string
  times_reviewed: number
  times_correct: number
  last_reviewed: string | null
  created_at: string
}

export default function VocabPage() {
  const [vocab, setVocab] = useState<VocabItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('list')
  const [dialogOpen, setDialogOpen] = useState(false)

  // Add form state
  const [newJapanese, setNewJapanese] = useState('')
  const [newReading, setNewReading] = useState('')
  const [newEnglish, setNewEnglish] = useState('')
  const [newExample, setNewExample] = useState('')
  const [newLevel, setNewLevel] = useState('N5')

  // Practice state
  const [practiceIndex, setPracticeIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [practiceItems, setPracticeItems] = useState<VocabItem[]>([])

  useEffect(() => {
    fetchVocab()
  }, [])

  const fetchVocab = async () => {
    try {
      const res = await fetch('/api/vocab')
      const data = await res.json()
      setVocab(data)
    } catch {
      console.error('Failed to fetch vocab')
    } finally {
      setLoading(false)
    }
  }

  const addVocab = async () => {
    if (!newJapanese.trim() || !newReading.trim() || !newEnglish.trim()) return

    try {
      const res = await fetch('/api/vocab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          japanese: newJapanese.trim(),
          reading: newReading.trim(),
          english: newEnglish.trim(),
          example_sentence: newExample.trim() || null,
          level: newLevel,
        }),
      })
      const data = await res.json()
      setVocab([data, ...vocab])
      setNewJapanese('')
      setNewReading('')
      setNewEnglish('')
      setNewExample('')
      setNewLevel('N5')
      setDialogOpen(false)
    } catch {
      console.error('Failed to add vocab')
    }
  }

  const deleteVocab = async (id: string) => {
    try {
      await fetch('/api/vocab', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      setVocab(vocab.filter((v) => v.id !== id))
    } catch {
      console.error('Failed to delete vocab')
    }
  }

  const startPractice = () => {
    const shuffled = [...vocab].sort(() => Math.random() - 0.5)
    setPracticeItems(shuffled)
    setPracticeIndex(0)
    setShowAnswer(false)
    setTab('practice')
  }

  const markAnswer = async (correct: boolean) => {
    const item = practiceItems[practiceIndex]
    try {
      await fetch('/api/vocab', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          times_reviewed: item.times_reviewed + 1,
          times_correct: item.times_correct + (correct ? 1 : 0),
          last_reviewed: new Date().toISOString(),
        }),
      })

      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vocab_reviewed: 1,
          vocab_correct: correct ? 1 : 0,
        }),
      })
    } catch {
      console.error('Failed to update vocab')
    }

    setShowAnswer(false)
    if (practiceIndex < practiceItems.length - 1) {
      setPracticeIndex(practiceIndex + 1)
    } else {
      setTab('list')
    }
  }

  const currentPractice = practiceItems[practiceIndex]
  const accuracy = (item: VocabItem) =>
    item.times_reviewed > 0
      ? Math.round((item.times_correct / item.times_reviewed) * 100)
      : 0

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h1 className="text-lg font-bold">Vocabulary</h1>
          <p className="text-xs text-muted-foreground">{vocab.length} words saved</p>
        </div>
        <div className="flex gap-2">
          {vocab.length > 0 && (
            <Button variant="outline" size="sm" onClick={startPractice}>
              <RotateCcw className="mr-1 h-4 w-4" />
              Practice
            </Button>
          )}
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Vocabulary</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input
                  placeholder="Japanese (e.g. 食べる)"
                  value={newJapanese}
                  onChange={(e) => setNewJapanese(e.target.value)}
                />
                <Input
                  placeholder="Reading (e.g. たべる / taberu)"
                  value={newReading}
                  onChange={(e) => setNewReading(e.target.value)}
                />
                <Input
                  placeholder="English meaning"
                  value={newEnglish}
                  onChange={(e) => setNewEnglish(e.target.value)}
                />
                <Input
                  placeholder="Example sentence (optional)"
                  value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                />
                <div className="flex gap-2">
                  {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => (
                    <Button
                      key={level}
                      variant={newLevel === level ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setNewLevel(level)}
                    >
                      {level}
                    </Button>
                  ))}
                </div>
                <Button onClick={addVocab} className="w-full">
                  Add Word
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-3 grid w-auto grid-cols-2">
          <TabsTrigger value="list">Word List</TabsTrigger>
          <TabsTrigger value="practice" disabled={vocab.length === 0}>
            Practice
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="flex-1 mt-0">
          <ScrollArea className="h-[calc(100vh-12rem)]">
            <div className="mx-auto max-w-2xl space-y-2 p-4">
              {vocab.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="mb-4 text-6xl">📝</div>
                  <h2 className="text-xl font-semibold">No vocabulary yet</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Add words to build your vocabulary list.
                  </p>
                </div>
              ) : (
                vocab.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-bold">{item.japanese}</span>
                          <Badge variant="secondary">{item.level}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{item.reading}</p>
                        <p className="text-sm font-medium">{item.english}</p>
                        {item.example_sentence && (
                          <p className="text-xs text-muted-foreground italic">
                            {item.example_sentence}
                          </p>
                        )}
                        {item.times_reviewed > 0 && (
                          <p className="text-xs text-muted-foreground">
                            Reviewed {item.times_reviewed}x &middot; {accuracy(item)}% correct
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteVocab(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="practice" className="flex-1 mt-0">
          {currentPractice ? (
            <div className="mx-auto max-w-md px-4 py-8">
              <div className="mb-4 text-center text-sm text-muted-foreground">
                {practiceIndex + 1} / {practiceItems.length}
              </div>
              <Card className="p-8 text-center">
                <p className="text-4xl font-bold mb-2">{currentPractice.japanese}</p>
                <p className="text-lg text-muted-foreground mb-6">{currentPractice.reading}</p>

                {showAnswer ? (
                  <div className="space-y-4">
                    <div className="rounded-lg bg-muted p-4">
                      <p className="text-lg font-semibold">{currentPractice.english}</p>
                      {currentPractice.example_sentence && (
                        <p className="mt-2 text-sm text-muted-foreground italic">
                          {currentPractice.example_sentence}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3 justify-center">
                      <Button
                        variant="outline"
                        onClick={() => markAnswer(false)}
                        className="flex-1"
                      >
                        <X className="mr-1 h-4 w-4" />
                        Wrong
                      </Button>
                      <Button onClick={() => markAnswer(true)} className="flex-1">
                        <Check className="mr-1 h-4 w-4" />
                        Correct
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button onClick={() => setShowAnswer(true)} className="w-full" size="lg">
                    Show Answer
                  </Button>
                )}
              </Card>
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-muted-foreground">
                Click &quot;Practice&quot; to start reviewing your vocabulary.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
