import { NextRequest, NextResponse } from 'next/server'
import { generateQuestions } from '@/lib/question-generator'
import { Level } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { level, count = 10, usedIds = [] } = body

    if (!['debutant', 'intermediaire', 'avance'].includes(level)) {
      return NextResponse.json({ error: 'Niveau invalide' }, { status: 400 })
    }

    const questions = await generateQuestions(level as Level, count, usedIds)
    return NextResponse.json({ questions })
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Erreur génération' }, { status: 500 })
  }
}
