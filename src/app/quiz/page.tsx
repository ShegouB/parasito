'use client'
import { useQuizStore } from '@/lib/quiz-store'
import { Timer } from '@/components/quiz/Timer'
import { QuestionCard } from '@/components/quiz/QuestionCard'
import { Results } from '@/components/quiz/Results'
import { motion } from 'framer-motion'
import { Microscope, ArrowLeft } from 'lucide-react'

export default function QuizPage() {
  const { session, resetSession } = useQuizStore()

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Aucune session active. <a href="/" className="text-blue-600 underline">Retour à l'accueil</a></p>
      </div>
    )
  }

  const progress = ((session.currentIndex + (session.status === 'finished' ? 1 : 0)) / session.questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button onClick={resetSession} className="flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Quitter
          </button>

          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-slate-800 text-sm">
              {session.level === 'debutant' ? '🟢 Débutant' :
               session.level === 'intermediaire' ? '🟡 Intermédiaire' : '🔴 Avancé'}
            </span>
          </div>

          {session.status === 'running' && (
            <div className="text-right">
              <p className="text-xs text-slate-400">Question</p>
              <p className="text-sm font-bold text-slate-700">
                {session.currentIndex + 1}/{session.questions.length}
              </p>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-slate-100">
          <motion.div
            className="h-full bg-blue-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {session.status === 'running' && (
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
            <Timer />
          </div>
        )}

        {session.status === 'running' ? <QuestionCard /> : <Results />}
      </main>
    </div>
  )
}
