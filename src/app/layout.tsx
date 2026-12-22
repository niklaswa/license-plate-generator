import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const title = 'License Plate Generator';
const description = 'Design a European license plate and download it as a PNG for the display in your Tesla.';

export const metadata: Metadata = {
  metadataBase: new URL('https://license-plate.niklas.top'),
  title,
  description,
  icons: '/favicon.svg',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', title, description },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
