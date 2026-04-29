-- ============================================
-- PARASITO QUIZ - Schéma Supabase (PostgreSQL)
-- Copiez-collez ce SQL dans Supabase SQL Editor
-- ============================================

-- Table: sessions de quiz
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  level TEXT NOT NULL CHECK (level IN ('debutant', 'intermediaire', 'avance')),
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 10,
  duration_seconds INTEGER,
  answers JSONB,
  questions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Table: questions générées (cache local)
CREATE TABLE IF NOT EXISTS cached_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  level TEXT NOT NULL,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  source TEXT,
  used_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days'
);

-- Index pour éviter les doublons
CREATE INDEX IF NOT EXISTS idx_cached_questions_level ON cached_questions(level);
CREATE INDEX IF NOT EXISTS idx_cached_questions_expires ON cached_questions(expires_at);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON quiz_sessions(user_id);

-- RLS Policies
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cached_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sessions" ON quiz_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON quiz_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can read cached questions" ON cached_questions
  FOR SELECT USING (true);

CREATE POLICY "Service role can manage cached questions" ON cached_questions
  FOR ALL USING (auth.role() = 'service_role');

-- Fonction pour nettoyer les questions expirées
CREATE OR REPLACE FUNCTION cleanup_expired_questions()
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM cached_questions WHERE expires_at < NOW();
END;
$$;
