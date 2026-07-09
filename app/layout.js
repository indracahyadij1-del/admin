import './globals.css';

export const metadata = {
  title: 'Rekber-Game Admin',
  description: 'Dashboard admin untuk memonitor transaksi Rekber-Game',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}