import type { Metadata, Viewport } from 'next';
import { Cinzel, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { RootProviders } from '@/components/layout/RootProviders';
import { Footer } from '@/components/layout/Footer';

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'CINEMAVERSE — Beyond the Screen',
    template: '%s | CINEMAVERSE',
  },
  description:
    'An immersive interactive fan observatory exploring fictional universes, character constellations, multiverse timelines, 3D scenes, and lore challenges.',
  openGraph: {
    title: 'CINEMAVERSE — Beyond the Screen',
    description:
      'Step beyond the screen into interconnected cinematic universes, timelines, 3D scenes, and interactive challenges.',
    type: 'website',
    images: ['/api/og?title=CINEMAVERSE&subtitle=Beyond+the+Screen&tag=OBSERVATORY'],
  },
};

export const viewport: Viewport = {
  themeColor: '#030308',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isMockMode = !process.env.TMDB_API_KEY;

  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#2D6BFF]/40 selection:text-[#F3F4FF]">
        <RootProviders isMockMode={isMockMode}>
          {children}
          <Footer />
        </RootProviders>
      </body>
    </html>
  );
}
