import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ParasitoQuiz',
  description: 'Plateforme de révision en parasitologie pour le concours IAS / Analyses Biomédicales, Bénin',
  keywords: ['parasitologie', 'quiz médical', 'IAS', 'analyses biomédicales', 'Bénin', 'concours santé'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
