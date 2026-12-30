import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'Vigilens APA — Advanced People & Spatial Analytics',
  description:
    'Spatio-temporal camera topology, segmentation-based ReID, multi-day journey pathways, and AI Assistant for CCTV intelligence.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--card)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
              fontSize: '13px',
              borderRadius: '10px',
              boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
            },
          }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
