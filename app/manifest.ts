import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/'
    ? `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`
    : '';

export default function manifest(): MetadataRoute.Manifest {
  const rootScope = basePath ? `${basePath}/` : '/';
  return {
    id: rootScope,
    name: 'HCP Tonnetz — 3D Harmonic Lattice & Synthesizer',
    short_name: 'HCP Tonnetz',
    description:
      'Cross-device 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Web Audio Synthesizer.',
    start_url: rootScope,
    scope: rootScope,
    display: 'standalone',
    orientation: 'any',
    background_color: '#07090F',
    theme_color: '#07090F',
    categories: ['music', 'education', 'utilities'],
    icons: [
      {
        src: `${basePath}/pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}/pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}/pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
