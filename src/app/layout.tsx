import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'W05 Movie Dashboard', description: 'Dashboard with Next.js, MySQL and Chart.js' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
