'use client'
import { motion } from 'framer-motion'
import { useQuizStore } from '@/lib/quiz-store'
import { CheckCircle, XCircle, RotateCcw, Trophy, TrendingUp } from 'lucide-react'

const LEVEL_LABELS = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
}

export function Results() {
  const { session, resetSession, startSession } = useQuizStore()

  if (!session || session.status !== 'finished') return null

  const totalQ = session.questions.length
  const score = session.score ?? 0
  const pct = Math.round((score / totalQ) * 100)
  const duration = Math.round((session.timeLimit - session.timeRemaining) / 60)

  const grade =
    pct >= 80 ? { label: 'Excellent !', color: 'text-emerald-600', bg: 'bg-emerald-50', emoji: '🏆' } :
    pct >= 60 ? { label: 'Bien !', color: 'text-blue-600', bg: 'bg-blue-50', emoji: '👍' } :
    pct >= 40 ? { label: 'Passable', color: 'text-amber-600', bg: 'bg-amber-50', emoji: '📚' } :
    { label: 'À retravailler', color: 'text-red-600', bg: 'bg-red-50', emoji: '💪' }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      {/* Score card */}
      <div className={`rounded-2xl p-8 text-center ${grade.bg} border border-opacity-20`}>
        <div className="text-5xl mb-3">{grade.emoji}</div>
        <div className="text-6xl font-bold mb-1" style={{ color: 'inherit' }}>
          <span className={grade.color}>{pct}%</span>
        </div>
        <p className={`text-xl font-semibold mb-1 ${grade.color}`}>{grade.label}</p>
        <p className="text-slate-600 text-sm">
          {score} / {totalQ} bonnes réponses · {LEVEL_LABELS[session.level]} · {duration} min
        </p>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-sm text-slate-600 mb-2">
          <span>Score</span>
          <span>{score}/{totalQ}</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            className={`h-full rounded-full ${
              pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-blue-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500'
            }`}
          />
        </div>
      </div>

      {/* Question review */}
      <div className="space-y-3">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Révision détaillée
        </h3>
        {session.questions.map((q, i) => {
          const userAnswer = session.answers[i]
          const correct = userAnswer === q.correctIndex
          return (
            <div
              key={q.id}
              className={`p-4 rounded-xl border-l-4 ${correct ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'}`}
            >
              <div className="flex items-start gap-3">
                {correct
                  ? <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  : <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 mb-1">{q.question}</p>
                  <p className="text-xs text-slate-600">
                    <span className="font-medium">Votre réponse :</span>{' '}
                    <span className={correct ? 'text-emerald-700' : 'text-red-700'}>
                      {userAnswer !== null ? q.options[userAnswer] : 'Sans réponse'}
                    </span>
                  </p>
                  {!correct && (
                    <p className="text-xs text-slate-600 mt-1">
                      <span className="font-medium">Bonne réponse :</span>{' '}
                      <span className="text-emerald-700">{q.options[q.correctIndex]}</span>
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-2 italic">{q.explanation}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => startSession(session.level)}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Recommencer
        </button>
        <button
          onClick={resetSession}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
        >
          <Trophy className="w-4 h-4" />
          Accueil
        </button>
      </div>
    </motion.div>
  )
}
