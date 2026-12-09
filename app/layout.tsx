import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IK MART RECOVERY MISSION | Financial Control & Management OS',
  description: 'Complete Business Recovery, 3-Way Ledgers, EMI Tracker & Staff Target System for IK MART',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}