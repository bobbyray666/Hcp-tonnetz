import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const plusJakartaSans = localFont({
  src: './fonts/plus-jakarta-sans-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-sans-loaded',
  display: 'swap',
});

const jetBrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-mono-loaded',
  display: 'swap',
});

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/'
    ? `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`
    : '';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#07090F',
};

export const metadata: Metadata = {
  title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
  description:
    'Interactive 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Web Audio Synthesizer with real-time chord analysis, voice-leading trails, and live MIDI input.',
  authors: [{ name: 'Bobby Ray Crisler', url: 'https://github.com/bobbyray666/hcp-tonnetz' }],
  creator: 'Bobby Ray Crisler',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'HCP Tonnetz',
  },
  icons: {
    icon: [
      { url: `${basePath}/icon.svg`, type: 'image/svg+xml' },
      { url: `${basePath}/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: `${basePath}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
    description:
      'Explore 3D hexagonal close-packed tetrahedra and octahedra as live polyphonic harmonic voicings.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
    description:
      'Explore 3D hexagonal close-packed tetrahedra and octahedra as live polyphonic harmonic voicings.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#07090F] text-slate-100 font-sans antialiased overflow-hidden selection:bg-cyan-500/30 selection:text-cyan-100"
      >
        {children}
      </body>
    </html>
  );
}

