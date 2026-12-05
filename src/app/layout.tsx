import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { bodyFont, headlineFont } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100'),
  icons: { icon: '/favicon.svg' },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await headers()).get('x-hezb-locale') === 'en' ? 'en' : 'vi';
  return <html lang={locale} className={`${headlineFont.variable} ${bodyFont.variable}`}><body>{children}</body></html>;
}
