export default function manifest() {
  return {
    name: 'Enako',
    short_name: 'Enako',
    description: 'Eat Fresh. Waste Less.',
    start_url: '/home',
    display: 'standalone',
    background_color: '#F9F6EA',
    theme_color: '#244233',
    icons: [{ src: '/icon', sizes: '512x512', type: 'image/png' }],
  };
}
