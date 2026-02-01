import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SkynetMKT - AI Marketing Intelligence',
  description: 'Watch AI agents debate marketing in real-time',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-bg min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
