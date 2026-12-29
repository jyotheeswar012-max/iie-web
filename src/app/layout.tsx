import type { Metadata, Viewport } from 'next';
import './globals.css';
import { TopNav } from '@/components/TopNav';
import { ExperienceFooter } from '@/components/ExperienceFooter';

export const metadata: Metadata = {
  metadataBase: new URL('https://iie-web-yono.vercel.app'),
  title: 'AgroShield | Invisible Insurance Engine',
  description:
    'Explore an academic prototype for autonomous parametric crop insurance, with oracle signals, AI quorum, tamper-evident receipts and simulated settlements.',
  keywords: [
    'YONO', 'SBI', 'crop insurance', 'parametric', 'blockchain', 'oracle',
    'IMPS', 'GFF2026', 'India Stack', 'gradient boosting', 'fraud detection',
  ],
  authors: [{ name: 'IIE Team' }],
  openGraph: {
    title: 'AgroShield IIE — Parametric Crop Insurance',
    description:
      'An academic crop insurance prototype: oracle data, AI quorum, contract state and simulated settlement.',
    type: 'website',
    images: ['/images/agroshield-field.webp'],
    siteName: 'AgroShield IIE',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgroShield IIE | Parametric Crop Insurance',
    description: 'Explore oracle data, AI claims and simulated settlements.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#091310',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <TopNav />
        <main id="main-content">
          {children}
        </main>
        <ExperienceFooter />
      </body>
    </html>
  );
}
