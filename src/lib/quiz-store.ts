import { create } from 'zustand'
import { QuizSession, Level } from '@/types'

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
  debutant: 1800,      // 30 min
  intermediaire: 1500, // 25 min
  avance: 1200,        // 20 min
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
        body: JSON.stringify({ level }),
      })
      
      if (!res.ok) throw new Error('Erreur lors du chargement des questions')
      
      // CORRECTION : On récupère directement le tableau (pas de { questions })
      const questions = await res.json()

      if (!Array.isArray(questions)) {
        throw new Error('Format de données invalide reçu de l\'API')
      }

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
      console.error("Start Session Error:", error)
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

    // CORRECTION : Typage explicite de l'accumulateur (acc: number)
    const score = session.answers.reduce((acc: number, answer, i) => {
      const isCorrect = answer === session.questions[i].correctIndex
      return isCorrect ? acc + 1 : acc
    }, 0)

    const duration = session.timeLimit - session.timeRemaining
    const finished: QuizSession = { 
      ...session, 
      status: 'finished' as const, 
      score, 
      finishedAt: new Date() 
    }
    set({ session: finished })

    // Sauvegarde des statistiques
    fetch('/api/user/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: session.level,
        score,
        totalQuestions: session.questions.length,
        duration,
        answers: session.answers,
        questions: session.questions.map(q => ({ 
          question: q.question, 
          correctIndex: q.correctIndex 
        })),
      }),
    }).catch(err => console.error("Stats save error:", err))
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
