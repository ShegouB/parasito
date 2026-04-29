import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  const session = await getServerSession()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  try {
    const { data, error } = await supabaseAdmin()
      .from('quiz_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw error

    const sessions = data || []
    const totalSessions = sessions.length
    const avgScore = totalSessions > 0
      ? Math.round(sessions.reduce((s, r) => s + (r.score / r.total_questions * 100), 0) / totalSessions)
      : 0
    const bestScore = totalSessions > 0
      ? Math.max(...sessions.map(r => Math.round(r.score / r.total_questions * 100)))
      : 0

    return NextResponse.json({ totalSessions, averageScore: avgScore, bestScore, recentSessions: sessions.slice(0, 10) })
  } catch {
    return NextResponse.json({ totalSessions: 0, averageScore: 0, bestScore: 0, recentSessions: [] })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { level, score, totalQuestions, duration, answers, questions } = body

    const { error } = await supabaseAdmin()
      .from('quiz_sessions')
      .insert({
        level,
        score,
        total_questions: totalQuestions,
        duration_seconds: duration,
        answers: JSON.stringify(answers),
        questions: JSON.stringify(questions),
        completed_at: new Date().toISOString(),
      })

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Save session error:', error)
    return NextResponse.json({ error: 'Erreur sauvegarde' }, { status: 500 })
  }
}
