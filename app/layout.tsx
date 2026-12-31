import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { AppShell } from '@/components/AppShell';
import './globals.css';

const dmSans = localFont({ src: './dm-sans.woff2', weight: '100 1000', variable: '--font-dm-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Plano 2027',
  description: 'Rotina de estudos, treino e alimentação',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Plano 2027' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#181c26' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={dmSans.variable}>
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
