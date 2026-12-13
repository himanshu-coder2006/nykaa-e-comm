import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AdminThemeProvider } from '@/components/admin/AdminThemeProvider';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'REFLECT Admin',
  description: 'Admin console for REFLECT Fashion',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AdminThemeProvider>{children}</AdminThemeProvider>
      </body>
    </html>
  );
}
