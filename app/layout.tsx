import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'GradeFlow - Student Marks Management System',
  description: 'Manage students, subjects, and compute performance metrics seamlessly.',
  icons: {
    icon: '/favicon.png',
  },
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full bg-[#070A13] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/20 selection:text-indigo-200">
        {/* Toast Notifications */}
        <Toaster theme="dark" richColors closeButton position="bottom-center" />

        {/* Navigation Bar */}
        <Navbar />

        {/* Page Main Content Container */}
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
};

export default RootLayout;
