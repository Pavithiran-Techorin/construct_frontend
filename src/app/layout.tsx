import '@/styles/globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/AuthContext';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'ConstructSite — Attendance & Payments',
  description: 'Construction site attendance and payments management system',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#13151e',
                color: '#e2e8f0',
                border: '1px solid #2d3045',
                borderRadius: '10px',
                fontSize: '13px',
              },
              success: { iconTheme: { primary: '#86efac', secondary: '#13151e' } },
              error: { iconTheme: { primary: '#fca5a5', secondary: '#13151e' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
