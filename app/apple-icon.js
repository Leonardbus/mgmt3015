import { ImageResponse } from 'next/og';
import { NoteMark } from '@/components/Logo';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#244233' }}>
        <NoteMark size={104} color="#F9F6EA" strokeWidth={6} />
      </div>
    ),
    size,
  );
}
