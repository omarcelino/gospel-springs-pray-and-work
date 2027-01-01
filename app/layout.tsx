import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DM_Mono, Inter } from 'next/font/google';
import Box from '@mui/material/Box';
import ThemeRegistry from '@/components/ThemeRegistry';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { SITE } from '@/lib/site';
import './globals.css';

const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
// Medium (500) is the heaviest DM Mono made: a higher weight would be a blurry browser imitation.
const displayFont = DM_Mono({ subsets: ['latin'], weight: '500', style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_KE',
    images: [{ url: '/assets/event-poster.png', width: 691, height: 900, alt: 'Pray & Work! event poster featuring Pastor Mebo Praise' }],
  },
  twitter: { card: 'summary_large_image', images: ['/assets/event-poster.png'] },
};

export const viewport: Viewport = { themeColor: SITE.themeColor };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body>
        <ThemeRegistry>
          <a href="#main" className="skip-link">Skip to content</a>
          <SiteHeader />
          <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none' }}>
            {children}
          </Box>
          <SiteFooter />
        </ThemeRegistry>
      </body>
    </html>
  );
}
