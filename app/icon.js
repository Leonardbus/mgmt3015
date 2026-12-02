import { ImageResponse } from 'next/og';
import { NoteMark } from '@/components/Logo';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#244233' }}>
        <NoteMark size={300} color="#F9F6EA" strokeWidth={6} />
      </div>
    ),
    size,
  );
}
