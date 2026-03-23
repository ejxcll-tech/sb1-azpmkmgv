import './globals.css';
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space', weight: ['300','400','500','600','700'] });

export const metadata: Metadata = {
  title: 'Solo Founder Launchpad — Idea to Revenue, One Platform | Empowered Solutions',
  description: 'The complete hub for solo founders. Manage your project from idea to production, then drive marketing and sales — landing pages, email automation, payments, and CRM in one place.',
  keywords: ['solo founder', 'launch pad', 'founder hub', 'project management', 'landing page builder', 'email automation', 'stripe checkout', 'solofounder.work'],
  openGraph: {
    title: 'Solo Founder Launchpad — Idea to Revenue, One Platform',
    description: 'Manage your project, launch your product, and drive sales — all from one place.',
    url: 'https://www.solofounder.work',
    siteName: 'Solo Founder Launchpad by Empowered Solutions',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
