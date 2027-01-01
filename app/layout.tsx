import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { AppShell } from '@/components/AppShell';
import './globals.css';

const dmSans = localFont({ src: './dm-sans.woff2', weight: '100 1000', variable: '--font-dm-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Ace07x',
  description: 'Minha rotina: o que fazer agora',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Ace07x' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#08090b',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={dmSans.variable}>
      <body className="font-sans antialiased">
        <div className="opening" aria-hidden="true">
          <div>Ace<span>0</span>7x</div>
          <small>by ACEON</small>
        </div>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
