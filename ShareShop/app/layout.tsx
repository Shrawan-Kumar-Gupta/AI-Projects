'use client';

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Layout/Navbar';
import Sidebar from '@/components/Layout/Sidebar';
import '@/styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
    },
  },
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="ShareShop - Premium Stock Market Analysis Platform" />
        <meta name="theme-color" content="#0a0e27" />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <div className="flex h-screen bg-dark-bg overflow-hidden">
              {/* Sidebar */}
              <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

              {/* Main Content */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Navbar */}
                <Navbar onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} />

                {/* Main Content Area */}
                <main className="flex-1 overflow-auto">
                  <div className="h-full">
                    {children}
                  </div>
                </main>
              </div>
            </div>

            {/* Toast Notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#111933',
                  color: '#e4e4e7',
                  border: '1px solid #2d3142',
                },
              }}
            />
          </ThemeProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
