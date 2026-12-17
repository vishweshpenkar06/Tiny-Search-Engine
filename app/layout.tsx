import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Fira_Code } from 'next/font/google'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  variable: '--font-sans',
})

const firaCode = Fira_Code({ 
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'Tiny Search Engine',
  description: 'A local-first search engine built from scratch. Index your documents and search them privately with TF-IDF, BM25, learned and semantic modes.',
  openGraph: {
    title: 'Tiny Search Engine',
    description: 'Your documents. Your machine. Instant search.',
    images: [{ url: '/social-preview.png', width: 1280, height: 720, alt: 'Tiny Search Engine search results' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tiny Search Engine',
    description: 'Your documents. Your machine. Instant search.',
    images: ['/social-preview.png'],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0F172A' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} ${firaCode.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
