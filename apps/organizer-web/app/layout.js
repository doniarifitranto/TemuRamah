import './globals.css';
import './dashboard-shell.css';
export const metadata = {
  title: 'TemuRamah — Penyelenggara',
  description:
    'Ruang kerja penyelenggara untuk mengelola acara inklusif.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
