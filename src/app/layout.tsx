import type { Metadata } from 'next'
import localFont from 'next/font/local' // [1]
import './globals.css'

// Configure the local font
const inter = localFont({
  src: './fonts/Inter/Inter-VariableFont_opsz,wght.ttf',
  display: 'swap',
})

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

