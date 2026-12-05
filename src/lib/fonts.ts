import { Inter, Playfair_Display } from 'next/font/google';

// Vietnamese subset is mandatory: fonts lacking precomposed glyphs detach stacked tone marks.
export const headlineFont = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-headline',
  fallback: ['Cambria', 'Times New Roman', 'serif'],
});

export const bodyFont = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-body',
  fallback: ['Segoe UI', 'Arial', 'sans-serif'],
});
