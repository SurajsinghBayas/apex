import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Apex — Multi-Agent AI Platform',
  description:
    'Run multiple AI agents in parallel. Apex is a multi-agent orchestration harness where anyone can spin up a fleet of AI agents backed by any model.',
  keywords: ['AI agents', 'multi-agent', 'orchestration', 'LLM', 'parallel AI'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Inter (body/UI), Plus Jakarta Sans (display headings), JetBrains Mono (code/output) */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
