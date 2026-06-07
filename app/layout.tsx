import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import Header from './components/Header';
import Chatbot from './components/Chatbot';
import Tutorial from './components/Tutorial';
import styles from './layout.module.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SmartATS | AI-Powered Applicant Tracking System',
  description: 'Automate your resume screening, candidate ranking, and recruitment workflow with advanced AI analysis.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body>
        <Header />
        <main className={styles.main}>
          {children}
        </main>
        <footer className={styles.footer}>
          <div>
            &copy; {new Date().getFullYear()} SmartATS POC. Created for IQMela Recruitment.
          </div>
          <div className={styles.footerLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Support</a>
          </div>
        </footer>
        {/* Global AI Chatbot — available on every page */}
        <Chatbot />
        {/* Interactive Tutorial — auto-starts for new users */}
        <Tutorial />
      </body>
    </html>
  );
}
