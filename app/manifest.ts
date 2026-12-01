import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'HCP Tonnetz — 3D Harmonic Lattice & Synthesizer',
    short_name: 'HCP Tonnetz',
    description:
      'Cross-device 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Web Audio Synthesizer.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#07090F',
    theme_color: '#07090F',
    categories: ['music', 'education', 'utilities'],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
