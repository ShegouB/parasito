import { NextRequest, NextResponse } from 'next/server'
import { generateQuestions } from '@/lib/question-generator'
import { Level } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { level, count = 10, usedIds = [] } = body

    // 1. Validation du niveau
    if (!['debutant', 'intermediaire', 'avance'].includes(level)) {
      return NextResponse.json({ error: 'Niveau invalide' }, { status: 400 })
    }

    // 2. Appel du générateur (qui contient vos 120 questions)
    const questions = await generateQuestions(level as Level, count, usedIds)

    // 3. CORRECTION MAJEURE : On renvoie DIRECTEMENT le tableau
    // Le store fait : const questions = await res.json()
    // Si on renvoie { questions }, le store reçoit un objet et crash.
    return NextResponse.json(questions)

  } catch (error) {
    console.error('Generate error:', error)
    // En cas d'erreur, on renvoie un tableau vide [] au lieu d'un objet d'erreur
    // Cela évite le message "Format de données invalide" sur l'interface
    return NextResponse.json([], { status: 500 })
  }
}
