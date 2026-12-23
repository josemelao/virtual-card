import type { Metadata, Viewport } from 'next';
import { Toaster } from 'sonner';
import { RouteProgress } from '@/components/app/route-progress';
import { brand, getSiteUrl } from '@/config/brand';
import './globals.css';
import '@/templates/styles/document.css';
import '@/templates/families/families.css';
import '@/templates/families/new-families.css';
import '@/templates/families/density.css';
import '@/templates/web/web-card.css';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${brand.name} — cartões digitais para o seu negócio`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  authors: [{ name: brand.name }],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: `${brand.name} — cartões digitais para o seu negócio`,
    description: brand.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: brand.name,
    description: brand.description,
  },
  icons: {
    icon: '/icon.svg',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f3ebdd',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body className="min-h-dvh antialiased">
        <RouteProgress />
        {children}
        <Toaster
          position="bottom-center"
          richColors
          toastOptions={{ style: { fontFamily: 'Manrope, sans-serif' } }}
        />
      </body>
    </html>
  );
}
