import './globals.css';
export const metadata = {
  title: 'TemuRamah — Penyelenggara',
  description:
    'Ruang untuk setiap pengunjung. Prototipe pengelolaan acara inklusif.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
