import type { Metadata } from 'next';
import SiteHeader from './components/site-header';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ludhiana Burrito | Zomato Lite',
  description: 'Read and write reviews for Ludhiana Burrito in Sector 32.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader />{children}</body></html>;
}
