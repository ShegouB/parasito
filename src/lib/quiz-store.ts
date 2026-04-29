import { create } from 'zustand'
import { QuizSession, QuizQuestion, Level } from '@/types'

interface QuizStore {
  session: QuizSession | null
  isLoading: boolean
  error: string | null

  startSession: (level: Level) => Promise<void>
  answerQuestion: (answerIndex: number) => void
  nextQuestion: () => void
  finishSession: () => void
  resetSession: () => void
  tick: () => void
}

const LEVEL_DURATIONS = {
  debutant: 1800,
  intermediaire: 1500,
  avance: 1200,
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  session: null,
  isLoading: false,
  error: null,

  startSession: async (level: Level) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, count: 10, usedIds: [] }),
      })
      if (!res.ok) throw new Error('Erreur chargement questions')
      const { questions } = await res.json()

      const timeLimit = LEVEL_DURATIONS[level]
      const session: QuizSession = {
        id: `session_${Date.now()}`,
        level,
        questions,
        answers: new Array(questions.length).fill(null),
        currentIndex: 0,
        startedAt: new Date(),
        timeLimit,
        timeRemaining: timeLimit,
        status: 'running',
      }
      set({ session, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.message })
    }
  },

  answerQuestion: (answerIndex: number) => {
    const { session } = get()
    if (!session || session.status !== 'running') return
    const newAnswers = [...session.answers]
    newAnswers[session.currentIndex] = answerIndex
    set({ session: { ...session, answers: newAnswers } })
  },

  nextQuestion: () => {
    const { session } = get()
    if (!session) return
    const nextIndex = session.currentIndex + 1
    if (nextIndex >= session.questions.length) {
      get().finishSession()
    } else {
      set({ session: { ...session, currentIndex: nextIndex } })
    }
  },

  finishSession: () => {
    const { session } = get()
    if (!session) return
    const score = session.answers.reduce((acc, answer, i) => {
      return answer === session.questions[i].correctIndex ? acc + 1 : acc
    }, 0)
    const duration = session.timeLimit - session.timeRemaining
    const finished = { ...session, status: 'finished' as const, score, finishedAt: new Date() }
    set({ session: finished })

    // Save to backend (best effort)
    fetch('/api/user/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: session.level,
        score,
        totalQuestions: session.questions.length,
        duration,
        answers: session.answers,
        questions: session.questions.map(q => ({ question: q.question, correctIndex: q.correctIndex })),
      }),
    }).catch(console.error)
  },

  resetSession: () => set({ session: null, error: null }),

  tick: () => {
    const { session } = get()
    if (!session || session.status !== 'running') return
    if (session.timeRemaining <= 1) {
      get().finishSession()
      return
    }
    set({ session: { ...session, timeRemaining: session.timeRemaining - 1 } })
  },
}))
