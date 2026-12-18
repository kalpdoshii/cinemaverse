import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#030308',
          borderRadius: '50%',
          border: '2px solid #D4AF37',
          color: '#F3F4FF',
          fontSize: 16,
          fontWeight: 700,
        }}
      >
        C
      </div>
    ),
    { ...size }
  );
}
