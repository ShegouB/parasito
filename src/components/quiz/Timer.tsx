'use client'
import { useEffect } from 'react'
import { useQuizStore } from '@/lib/quiz-store'

export function Timer() {
  const { session, tick } = useQuizStore()

  useEffect(() => {
    if (session?.status !== 'running') return
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [session?.status, tick])

  if (!session) return null

  const { timeRemaining } = session
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60
  const pct = (timeRemaining / session.timeLimit) * 100
  const isUrgent = timeRemaining < 120

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`text-3xl font-bold font-mono tabular-nums ${isUrgent ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-amber-500' : 'bg-red-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {isUrgent && (
        <p className="text-xs text-red-500 font-medium">⚠ Temps limité !</p>
      )}
    </div>
  )
}
