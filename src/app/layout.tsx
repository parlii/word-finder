import './globals.css'

import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next'
import { chillax, satoshi } from '@/lib/fonts';

export const metadata: Metadata = {
  title: 'Word Finder',
  description: 'Word finder powered by Claude',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <html lang="en" className={`${chillax.variable} ${satoshi.variable}`}>
        <body className={`${chillax.className}`}>{children}</body>
        <Analytics />
      </html>
    </>
  )
}
