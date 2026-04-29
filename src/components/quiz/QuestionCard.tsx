'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuizStore } from '@/lib/quiz-store'
import { CheckCircle, XCircle, ChevronRight, Lightbulb } from 'lucide-react'

const OPTION_LABELS = ['A', 'B', 'C', 'D']

export function QuestionCard() {
  const { session, answerQuestion, nextQuestion } = useQuizStore()
  const [showExplanation, setShowExplanation] = useState(false)

  if (!session || session.status === 'finished') return null

  const question = session.questions[session.currentIndex]
  const selectedAnswer = session.answers[session.currentIndex]
  const hasAnswered = selectedAnswer !== null
  const isCorrect = selectedAnswer === question.correctIndex
  const isLastQuestion = session.currentIndex === session.questions.length - 1

  const handleAnswer = (idx: number) => {
    if (hasAnswered) return
    answerQuestion(idx)
    setShowExplanation(false)
  }

  const handleNext = () => {
    setShowExplanation(false)
    nextQuestion()
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={session.currentIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8"
      >
        {/* Category badge */}
        <div className="mb-4">
          <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
            {question.category}
          </span>
        </div>

        {/* Question */}
        <h2 className="text-lg md:text-xl font-semibold text-slate-800 mb-6 leading-relaxed">
          {question.question}
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((option, idx) => {
            let style = 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 cursor-pointer'
            if (hasAnswered) {
              if (idx === question.correctIndex) {
                style = 'border-emerald-400 bg-emerald-50 cursor-default'
              } else if (idx === selectedAnswer) {
                style = 'border-red-400 bg-red-50 cursor-default'
              } else {
                style = 'border-slate-200 bg-slate-50 opacity-50 cursor-default'
              }
            }

            return (
              <motion.button
                key={idx}
                onClick={() => handleAnswer(idx)}
                whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                className={`w-full text-left flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 ${style}`}
              >
                <span className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${
                  hasAnswered && idx === question.correctIndex ? 'bg-emerald-500 text-white' :
                  hasAnswered && idx === selectedAnswer ? 'bg-red-500 text-white' :
                  'bg-white border-2 border-slate-300 text-slate-600'
                }`}>
                  {hasAnswered && idx === question.correctIndex ? <CheckCircle className="w-5 h-5" /> :
                   hasAnswered && idx === selectedAnswer ? <XCircle className="w-5 h-5" /> :
                   OPTION_LABELS[idx]}
                </span>
                <span className="text-slate-700 text-sm md:text-base leading-snug">{option}</span>
              </motion.button>
            )
          })}
        </div>

        {/* Post-answer section */}
        {hasAnswered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6"
          >
            {/* Result banner */}
            <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 ${
              isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}>
              {isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              <span className="font-medium text-sm">
                {isCorrect ? 'Excellent ! Bonne réponse !' : 'Incorrect. Consultez l\'explication.'}
              </span>
            </div>

            {/* Explanation toggle */}
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium mb-3"
            >
              <Lightbulb className="w-4 h-4" />
              {showExplanation ? 'Masquer' : 'Voir'} l'explication
            </button>

            <AnimatePresence>
              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-slate-700 leading-relaxed mb-4"
                >
                  <p className="font-medium text-blue-800 mb-2">Explication :</p>
                  <p>{question.explanation}</p>
                  {question.source && (
                    <p className="text-xs text-slate-500 mt-2">Source : {question.source}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleNext}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              {isLastQuestion ? 'Voir mes résultats' : 'Question suivante'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
