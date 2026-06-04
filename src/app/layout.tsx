import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Instrument_Serif, Geist_Mono } from 'next/font/google'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Sidebar } from '@/components/navigation/Sidebar'
import { CommandPalette } from '@/components/cockpit/CommandPalette'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const instrumentSerif = Instrument_Serif({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: 'Founder Cockpit',
  description: 'KI-natives Steuerungs-Cockpit für Unternehmer mit Verkaufshorizont',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="de"
      className={`${plusJakartaSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="h-full flex bg-background text-foreground">
        <TooltipProvider>
          <Sidebar />
          <CommandPalette />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </TooltipProvider>
      </body>
    </html>
  )
}
