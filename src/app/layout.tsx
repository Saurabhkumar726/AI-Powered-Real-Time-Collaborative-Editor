import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevCollab — Real-Time Collaborative Editor",
  description: "AI-powered real-time collaborative document editor with Yjs CRDT, Supabase Realtime, and GPT-4 RAG copilot.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('devcollab-theme') === 'dark' || (!localStorage.getItem('devcollab-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
