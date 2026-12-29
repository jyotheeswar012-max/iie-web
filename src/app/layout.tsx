import type { Metadata, Viewport } from 'next';
import './globals.css';
import './experience.css';
import { TopNav } from '@/components/TopNav';
import { ExperienceFooter } from '@/components/ExperienceFooter';

export const metadata: Metadata = {
  metadataBase: new URL('https://iie-web-yono.vercel.app'),
  title: 'AgroShield | Invisible Insurance Engine',
  description:
    'Explore real environmental data, transparent crop claim screening and verifiable evidence receipts. An academic research project.',
  keywords: [
    'crop insurance', 'parametric insurance', 'weather data', 'satellite data', 'crop health', 'NDVI', 'agriculture',
  ],
  authors: [{ name: 'IIE Team' }],
  openGraph: {
    title: 'AgroShield IIE — Parametric Crop Insurance',
    description:
      'Real environmental data, transparent crop claim screening and evidence receipts.',
    type: 'website',
    images: ['/images/field-sunrise.webp'],
    siteName: 'AgroShield IIE',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgroShield IIE | Parametric Crop Insurance',
    description: 'Explore actual weather and satellite data, transparent screening and evidence receipts.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6f4eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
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
