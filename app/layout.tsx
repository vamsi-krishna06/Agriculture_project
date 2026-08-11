import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AGRI MITRA AI - Crop Health & Weather Advisory',
  description: 'AI-powered agricultural decision-support system combining crop leaf diagnosis, live weather forecast, and deterministic safety rules for farmers.',
  keywords: ['Agriculture', 'AI Crop Diagnosis', 'Weather Advisory', 'Farming India', 'AgriMitra'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
