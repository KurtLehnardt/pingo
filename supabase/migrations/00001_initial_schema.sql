-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT DEFAULT 'New Conversation',
  mode TEXT NOT NULL CHECK (mode IN ('chat', 'tutor')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  japanese_text TEXT,
  english_explanation TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Vocab table
CREATE TABLE IF NOT EXISTS vocab (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  japanese TEXT NOT NULL,
  reading TEXT NOT NULL,
  english TEXT NOT NULL,
  example_sentence TEXT,
  level TEXT DEFAULT 'N5' CHECK (level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
  times_reviewed INTEGER DEFAULT 0,
  times_correct INTEGER DEFAULT 0,
  last_reviewed TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Progress table (one row per day)
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  messages_sent INTEGER DEFAULT 0,
  vocab_reviewed INTEGER DEFAULT 0,
  vocab_correct INTEGER DEFAULT 0,
  minutes_studied INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_vocab_level ON vocab(level);
CREATE INDEX IF NOT EXISTS idx_progress_date ON progress(date);

-- Enable RLS but allow all (no auth)
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE vocab ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on conversations" ON conversations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on messages" ON messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on vocab" ON vocab FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on progress" ON progress FOR ALL USING (true) WITH CHECK (true);
