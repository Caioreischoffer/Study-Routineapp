import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { AppShell } from '@/components/AppShell';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

const dmSans = localFont({ src: './dm-sans.woff2', weight: '100 1000', variable: '--font-dm-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Caio X',
  description: 'Minha rotina: o que fazer agora',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Caio X' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0f0d',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={dmSans.variable} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so the chosen colours never flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
