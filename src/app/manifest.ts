import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CINEMAVERSE — Beyond the Screen',
    short_name: 'CINEMAVERSE',
    description:
      'Immersive fan observatory for interconnected cinematic universes, timelines, characters, 3D scenes, and trivia trials.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030308',
    theme_color: '#030308',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
