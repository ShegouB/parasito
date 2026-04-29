'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuizStore } from '@/lib/quiz-store'
import { Level } from '@/types'
import { Microscope, Clock, BookOpen, Zap, ChevronRight, Loader2, FlaskConical, Brain } from 'lucide-react'

const LEVELS = [
  {
    id: 'debutant' as Level,
    label: 'Débutant',
    sublabel: 'Licence L1 – L2',
    description: 'Morphologie, cycles biologiques, identification microscopique de base',
    time: '30 min',
    questions: 10,
    color: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-800',
    icon: BookOpen,
  },
  {
    id: 'intermediaire' as Level,
    label: 'Intermédiaire',
    sublabel: 'Licence L3',
    description: 'Techniques d\'analyses, diagnostic différentiel, physiopathologie',
    time: '25 min',
    questions: 10,
    color: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    badge: 'bg-amber-100 text-amber-800',
    icon: FlaskConical,
  },
  {
    id: 'avance' as Level,
    label: 'Avancé',
    sublabel: 'Master / Concours',
    description: 'Cas cliniques complexes, résistances, immunologie parasitaire',
    time: '20 min',
    questions: 10,
    color: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    text: 'text-violet-700',
    badge: 'bg-violet-100 text-violet-800',
    icon: Brain,
  },
]

const TOPICS = [
  'Plasmodium falciparum', 'Entamoeba histolytica', 'Giardia lamblia',
  'Schistosoma mansoni', 'Toxoplasma gondii', 'Trypanosoma brucei',
  'Leishmania donovani', 'Ascaris lumbricoides', 'Wuchereria bancrofti',
  'Taenia solium', 'Strongyloides stercoralis', 'Cryptosporidium parvum'
]

export default function HomePage() {
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null)
  const router = useRouter()
  const { startSession, isLoading, error } = useQuizStore()

  const handleStart = async () => {
    if (!selectedLevel) return
    await startSession(selectedLevel)
    router.push('/quiz')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {TOPICS.map((t, i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.15, 0] }}
              transition={{ duration: 8, delay: i * 0.6, repeat: Infinity, repeatDelay: 4 }}
              className="absolute text-xs text-blue-400 font-mono whitespace-nowrap"
              style={{
                left: `${(i * 8.3) % 90}%`,
                top: `${(i * 7.7) % 80}%`,
              }}
            >
              {t}
            </motion.div>
          ))}
        </div>

        <div className="relative max-w-3xl mx-auto px-4 pt-16 pb-12 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-900/50"
          >
            <Microscope className="w-10 h-10 text-white" />
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Parasito<span className="text-blue-400">Quiz</span>
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-blue-200 text-lg mb-2"
          >
            Préparation au concours IAS / Analyses Biomédicales
          </motion.p>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="text-blue-300/70 text-sm"
          >
            Direction Départementale de la Santé des Collines — Bénin
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-6 mt-6 text-sm text-blue-300"
          >
            <span className="flex items-center gap-1"><Zap className="w-4 h-4" />Questions IA générées</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />Timer intégré</span>
            <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" />3 niveaux</span>
          </motion.div>
        </div>
      </div>

      {/* Level selection */}
      <div className="max-w-3xl mx-auto px-4 pb-16">
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-white/60 text-sm font-medium uppercase tracking-widest mb-6"
        >
          Choisissez votre niveau
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {LEVELS.map((level, i) => {
            const Icon = level.icon
            const isSelected = selectedLevel === level.id
            return (
              <motion.button
                key={level.id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                onClick={() => setSelectedLevel(level.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
                  isSelected
                    ? `${level.border} ${level.bg} border-2`
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="selected"
                    className="absolute inset-0 rounded-2xl ring-2 ring-offset-2 ring-offset-transparent"
                    style={{ ringColor: 'currentColor' }}
                  />
                )}

                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${level.color}`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>

                <h3 className={`font-bold text-lg mb-0.5 ${isSelected ? level.text : 'text-white'}`}>
                  {level.label}
                </h3>
                <p className={`text-xs mb-3 ${isSelected ? level.text + '/70' : 'text-white/50'}`}>
                  {level.sublabel}
                </p>
                <p className={`text-sm leading-snug mb-4 ${isSelected ? 'text-slate-600' : 'text-white/60'}`}>
                  {level.description}
                </p>

                <div className="flex gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${isSelected ? level.badge : 'bg-white/10 text-white/60'}`}>
                    {level.questions} questions
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${isSelected ? level.badge : 'bg-white/10 text-white/60'}`}>
                    <Clock className="w-3 h-3 inline mr-1" />
                    {level.time}
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
            >
              ⚠ {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start button */}
        <AnimatePresence>
          {selectedLevel && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <button
                onClick={handleStart}
                disabled={isLoading}
                className="w-full py-4 px-8 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-lg rounded-2xl transition-all duration-200 shadow-lg shadow-blue-900/50 flex items-center justify-center gap-3 disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Génération des questions en cours…
                  </>
                ) : (
                  <>
                    Commencer l'épreuve
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
              <p className="text-center text-white/40 text-xs mt-3">
                Questions générées par IA · Sources : PubMed · OMS · Base médicale locale
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
