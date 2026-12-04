import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevCollab — AI-Powered Real-Time Collaborative Editor",
  description:
    "Collaborate in real time, search engineering knowledge with AI, write technical documents, run code, and build together with DevCollab.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DevCollab — AI-Powered Real-Time Collaborative Editor",
    description:
      "Collaborate in real time, search engineering knowledge with AI, write technical documents, run code, and build together with DevCollab.",
    type: "website",
    siteName: "DevCollab",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevCollab — AI-Powered Real-Time Collaborative Editor",
    description:
      "Collaborate in real time, search engineering knowledge with AI, write technical documents, run code, and build together with DevCollab.",
  },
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
