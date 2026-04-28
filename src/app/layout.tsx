import type { Metadata } from 'next'
import { IBM_Plex_Mono, Sora } from 'next/font/google'
import './globals.css'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { DataProvider } from '@/components/layout/DataProvider'

const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const sora = Sora({
  weight: ['300', '400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'EnergyWatch — Smart Meter Dashboard',
  description:
    'Real-time IoT energy monitoring dashboard with automatic power theft detection, analytics, and remote relay control.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ibmPlexMono.variable} ${sora.variable} h-full`}>
      <body className="h-full overflow-hidden bg-[var(--color-base)] text-[var(--color-text)]">
        <DataProvider>
          <div className="flex h-full">
            <Sidebar />
            <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
              <Header />
              <main className="flex-1 overflow-y-auto p-6">
                {children}
              </main>
            </div>
          </div>
        </DataProvider>
      </body>
    </html>
  )
}
