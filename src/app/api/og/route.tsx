import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const title = (searchParams.get('title') ?? 'CINEMAVERSE').slice(0, 64);
  const subtitle = (searchParams.get('subtitle') ?? 'Beyond the Screen · Interactive Multiverse Observatory').slice(0, 140);
  const tag = (searchParams.get('tag') ?? 'DOSSIER').slice(0, 32).toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'radial-gradient(circle at 20% 20%, #1C2360 0%, #0A0B1E 45%, #030308 100%)',
          color: '#F3F4FF',
          border: '3px solid rgba(212, 175, 55, 0.55)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '20px',
              letterSpacing: '0.28em',
              color: '#D4AF37',
              textTransform: 'uppercase',
            }}
          >
            CINEMAVERSE · {tag}
          </span>
          <span style={{ fontSize: '18px', color: '#9EA3C7' }}>Unofficial Fan Observatory</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ fontSize: '68px', fontWeight: 700, lineHeight: 1.08, color: '#F3F4FF' }}>
            {title}
          </div>
          <div style={{ fontSize: '28px', lineHeight: 1.4, color: '#9EA3C7', maxWidth: '980px' }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(212, 175, 55, 0.35)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#9EA3C7',
          }}
        >
          <span>Beyond the Screen</span>
          <span style={{ color: '#2D6BFF' }}>Constellation · Timeline · Watch-Order · Arena</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
