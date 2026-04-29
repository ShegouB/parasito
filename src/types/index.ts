export type Level = 'debutant' | 'intermediaire' | 'avance'

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  category: string
  source?: string
  level: Level
}

export interface QuizSession {
  id: string
  level: Level
  questions: QuizQuestion[]
  answers: (number | null)[]
  currentIndex: number
  startedAt: Date
  finishedAt?: Date
  timeLimit: number // seconds
  timeRemaining: number
  score?: number
  status: 'idle' | 'running' | 'paused' | 'finished'
}

export interface UserStats {
  totalSessions: number
  averageScore: number
  bestScore: number
  byLevel: Record<Level, { sessions: number; avgScore: number }>
  recentSessions: SessionResult[]
}

export interface SessionResult {
  id: string
  level: Level
  score: number
  totalQuestions: number
  duration: number
  date: string
}

export interface PubMedArticle {
  title: string
  abstract: string
  authors: string[]
  year: number
  pmid: string
}
