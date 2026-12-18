import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'radial-gradient(circle at 50% 45%, #12143A 0%, #0A0B1E 45%, #030308 100%)',
          color: '#F3F4FF',
          border: '4px solid #D4AF37',
        }}
      >
        <div
          style={{
            fontSize: 20,
            letterSpacing: 8,
            color: '#D4AF37',
            marginBottom: 18,
          }}
        >
          NINE REALITIES · ONE OBSERVATORY
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: 12,
          }}
        >
          CINEMAVERSE
        </div>
        <div
          style={{
            fontSize: 28,
            color: '#9EA3C7',
            marginTop: 18,
          }}
        >
          Beyond the Screen
        </div>
      </div>
    ),
    { ...size }
  );
}
