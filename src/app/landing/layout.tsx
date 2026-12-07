import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vigilens APA — Computer Vision for Physical Spaces',
  description:
    'Turn ordinary CCTV footage into people analytics, live occupancy counting, staff recognition, and zone flow reports.',
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
      {children}
    </div>
  );
}
